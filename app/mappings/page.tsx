import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

async function createMapping(formData: FormData) {
  'use server';
  const fixtureId = Number(formData.get('fixtureId'));
  const bookmakerId = Number(formData.get('bookmakerId'));
  const status = String(formData.get('status') || 'PENDING');
  const confidence = Number(formData.get('confidence') || 0);
  if (!fixtureId || !bookmakerId) return;
  await prisma.eventMapping.upsert({
    where: { fixtureId_bookmakerId: { fixtureId, bookmakerId } },
    update: { status, confidence },
    create: { fixtureId, bookmakerId, status, confidence },
  });
  revalidatePath('/mappings');
}

export default async function MappingsPage() {
  const [mappings, fixtures, bookmakers] = await Promise.all([
    prisma.eventMapping.findMany({ include: { fixture: { include: { homeTeam: true, awayTeam: true } }, bookmaker: true } }),
    prisma.fixture.findMany({ include: { homeTeam: true, awayTeam: true } }),
    prisma.bookmaker.findMany(),
  ]);

  return (
    <main className="space-y-6">
      <h2 className="text-xl font-semibold">Event Mappings</h2>

      <form action={createMapping} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-white p-4 rounded border">
        <select name="fixtureId" className="border rounded px-3 py-2" required>
          <option value="">Fixture</option>
          {fixtures.map((f) => (
            <option key={f.id} value={f.id}>{f.homeTeam.name} vs {f.awayTeam.name}</option>
          ))}
        </select>
        <select name="bookmakerId" className="border rounded px-3 py-2" required>
          <option value="">Bookmaker</option>
          {bookmakers.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
        <select name="status" className="border rounded px-3 py-2">
          {['PENDING','MAPPED','AMBIGUOUS'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <input name="confidence" type="number" min="0" max="1" step="0.01" placeholder="Confidence" className="border rounded px-3 py-2" />
        <button className="bg-brand-600 text-white rounded px-4 py-2">Save</button>
      </form>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded border">
          <thead>
            <tr className="text-left text-sm text-gray-600">
              <th className="p-2">Fixture</th>
              <th className="p-2">Bookmaker</th>
              <th className="p-2">Status</th>
              <th className="p-2">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {mappings.map((m) => (
              <tr key={m.id} className="border-t">
                <td className="p-2">{m.fixture.homeTeam.name} vs {m.fixture.awayTeam.name}</td>
                <td className="p-2">{m.bookmaker.name}</td>
                <td className="p-2">{m.status}</td>
                <td className="p-2">{m.confidence.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
