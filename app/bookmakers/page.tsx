import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

async function createBookmaker(formData: FormData) {
  'use server';
  const name = String(formData.get('name') || '').trim();
  const slug = String(formData.get('slug') || '').trim();
  if (!name || !slug) return;
  await prisma.bookmaker.create({ data: { name, slug } });
  revalidatePath('/bookmakers');
}

export default async function BookmakersPage() {
  const bookmakers = await prisma.bookmaker.findMany({ orderBy: { name: 'asc' } });

  return (
    <main className="space-y-6">
      <h2 className="text-xl font-semibold">Bookmakers</h2>

      <form action={createBookmaker} className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-white p-4 rounded border">
        <input name="name" placeholder="Name" className="border rounded px-3 py-2" required />
        <input name="slug" placeholder="Slug" className="border rounded px-3 py-2" required />
        <button className="bg-brand-600 text-white rounded px-4 py-2">Create</button>
      </form>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded border">
          <thead>
            <tr className="text-left text-sm text-gray-600">
              <th className="p-2">ID</th>
              <th className="p-2">Name</th>
              <th className="p-2">Slug</th>
            </tr>
          </thead>
          <tbody>
            {bookmakers.map((b) => (
              <tr key={b.id} className="border-t">
                <td className="p-2">{b.id}</td>
                <td className="p-2">{b.name}</td>
                <td className="p-2">{b.slug}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
