import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

async function createPlayer(formData: FormData) {
  'use server';
  const name = String(formData.get('name') || '').trim();
  const country = String(formData.get('country') || '').trim() || null;
  const teamId = Number(formData.get('teamId') || '') || null;
  if (!name) return;
  await prisma.player.create({ data: { name, country, teamId } });
  revalidatePath('/players');
}

export default async function PlayersPage() {
  const [players, teams] = await Promise.all([
    prisma.player.findMany({ include: { team: true } }),
    prisma.team.findMany(),
  ]);

  return (
    <main className="space-y-6">
      <h2 className="text-xl font-semibold">Players</h2>

      <form action={createPlayer} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-white p-4 rounded border">
        <input name="name" placeholder="Name" className="border rounded px-3 py-2" required />
        <input name="country" placeholder="Country" className="border rounded px-3 py-2" />
        <select name="teamId" className="border rounded px-3 py-2">
          <option value="">No team</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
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
              <th className="p-2">Country</th>
              <th className="p-2">Team</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">{p.id}</td>
                <td className="p-2">{p.name}</td>
                <td className="p-2">{p.country ?? '-'}</td>
                <td className="p-2">{p.team?.name ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
