import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

async function createFixture(formData: FormData) {
  'use server';
  const competitionId = Number(formData.get('competitionId'));
  const seasonId = Number(formData.get('seasonId')) || null;
  const homeTeamId = Number(formData.get('homeTeamId'));
  const awayTeamId = Number(formData.get('awayTeamId'));
  const startTimeStr = String(formData.get('startTime'));
  const venueName = String(formData.get('venueName') || '').trim();
  if (!competitionId || !homeTeamId || !awayTeamId || !startTimeStr) return;
  const startTime = new Date(startTimeStr);
  let venueId: number | null = null;
  if (venueName) {
    const v = await prisma.venue.create({ data: { name: venueName } });
    venueId = v.id;
  }
  await prisma.fixture.create({
    data: { competitionId, seasonId, homeTeamId, awayTeamId, startTime, venueId },
  });
  revalidatePath('/fixtures');
}

export default async function FixturesPage() {
  const [fixtures, competitions, seasons, teams] = await Promise.all([
    prisma.fixture.findMany({
      include: {
        competition: true,
        season: true,
        homeTeam: true,
        awayTeam: true,
        venue: true,
      },
      orderBy: { startTime: 'asc' },
    }),
    prisma.competition.findMany(),
    prisma.season.findMany({ orderBy: { startDate: 'desc' } }),
    prisma.team.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <main className="space-y-6">
      <h2 className="text-xl font-semibold">Fixtures</h2>

      <form action={createFixture} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-white p-4 rounded border">
        <select name="competitionId" className="border rounded px-3 py-2" required>
          <option value="">Competition</option>
          {competitions.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select name="seasonId" className="border rounded px-3 py-2">
          <option value="">Season (optional)</option>
          {seasons.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select name="homeTeamId" className="border rounded px-3 py-2" required>
          <option value="">Home Team</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <select name="awayTeamId" className="border rounded px-3 py-2" required>
          <option value="">Away Team</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <input type="datetime-local" name="startTime" className="border rounded px-3 py-2" required />
        <input name="venueName" placeholder="Venue (optional)" className="border rounded px-3 py-2" />
        <button className="bg-brand-600 text-white rounded px-4 py-2 col-span-full md:col-span-1">Create</button>
      </form>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded border">
          <thead>
            <tr className="text-left text-sm text-gray-600">
              <th className="p-2">When</th>
              <th className="p-2">Competition</th>
              <th className="p-2">Fixture</th>
              <th className="p-2">Venue</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {fixtures.map((f) => (
              <tr key={f.id} className="border-t">
                <td className="p-2">{new Date(f.startTime).toLocaleString()}</td>
                <td className="p-2">{f.competition.name}</td>
                <td className="p-2">{f.homeTeam.name} vs {f.awayTeam.name}</td>
                <td className="p-2">{f.venue?.name ?? '-'}</td>
                <td className="p-2">{f.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
