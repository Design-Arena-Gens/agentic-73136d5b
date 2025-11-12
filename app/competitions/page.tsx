import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

async function createCompetition(formData: FormData) {
  'use server';
  const name = String(formData.get('name') || '').trim();
  const slug = String(formData.get('slug') || '').trim();
  const sportId = Number(formData.get('sportId'));
  if (!name || !slug || !sportId) return;
  await prisma.competition.create({ data: { name, slug, sportId } });
  revalidatePath('/competitions');
}

export default async function CompetitionsPage() {
  const [competitions, sports] = await Promise.all([
    prisma.competition.findMany({ include: { sport: true, seasons: true } }),
    prisma.sport.findMany(),
  ]);

  return (
    <main className="space-y-6">
      <h2 className="text-xl font-semibold">Competitions</h2>

      <form action={createCompetition} className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white p-4 rounded border">
        <input name="name" placeholder="Name" className="border rounded px-3 py-2" required />
        <input name="slug" placeholder="Slug" className="border rounded px-3 py-2" required />
        <select name="sportId" className="border rounded px-3 py-2" required>
          <option value="">Select sport</option>
          {sports.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <button className="bg-brand-600 text-white rounded px-4 py-2">Create</button>
      </form>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded border">
          <thead>
            <tr className="text-left text-sm text-gray-600">
              <th className="p-2">ID</th>
              <th className="p-2">Name</th>
              <th className="p-2">Slug</th>
              <th className="p-2">Sport</th>
              <th className="p-2">Seasons</th>
            </tr>
          </thead>
          <tbody>
            {competitions.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-2">{c.id}</td>
                <td className="p-2">{c.name}</td>
                <td className="p-2">{c.slug}</td>
                <td className="p-2">{c.sport.name}</td>
                <td className="p-2">{c.seasons.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
