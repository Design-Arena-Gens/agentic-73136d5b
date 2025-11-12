import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

async function createTeam(formData: FormData) {
  'use server';
  const name = String(formData.get('name') || '').trim();
  const slug = String(formData.get('slug') || '').trim();
  const sportId = Number(formData.get('sportId'));
  if (!name || !slug || !sportId) return;
  await prisma.team.create({ data: { name, slug, sportId } });
  revalidatePath('/teams');
}

export default async function TeamsPage() {
  const [teams, sports] = await Promise.all([
    prisma.team.findMany({ include: { sport: true } }),
    prisma.sport.findMany(),
  ]);

  return (
    <main className="space-y-6">
      <h2 className="text-xl font-semibold">Teams</h2>

      <form action={createTeam} className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white p-4 rounded border">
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
            </tr>
          </thead>
          <tbody>
            {teams.map((t) => (
              <tr key={t.id} className="border-t">
                <td className="p-2">{t.id}</td>
                <td className="p-2">{t.name}</td>
                <td className="p-2">{t.slug}</td>
                <td className="p-2">{t.sport.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
