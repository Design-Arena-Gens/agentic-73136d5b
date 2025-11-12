import { prisma } from '@/lib/db';

function hasValue<T>(v: T | null | undefined): v is T { return v !== null && v !== undefined; }

export default async function AuditsPage() {
  const fixtures = await prisma.fixture.findMany({
    include: { homeTeam: true, awayTeam: true, venue: true, competition: true, mappings: true },
    orderBy: { startTime: 'asc' }
  });

  const missingDetails = fixtures.filter((f) => !f.startTime || !f.homeTeamId || !f.awayTeamId);
  const noVenue = fixtures.filter((f) => !f.venueId);
  const unmapped = fixtures.filter((f) => f.mappings.length === 0 || f.mappings.every(m => m.status !== 'MAPPED'));

  return (
    <main className="space-y-8">
      <h2 className="text-xl font-semibold">Audits</h2>

      <section>
        <h3 className="font-medium mb-2">Fixtures with missing critical details</h3>
        <List items={missingDetails.map(f => ({
          id: f.id,
          text: `${f.competition.name}: ${f.homeTeam.name} vs ${f.awayTeam.name}`
        }))} empty="No issues found" />
      </section>

      <section>
        <h3 className="font-medium mb-2">Fixtures without venue</h3>
        <List items={noVenue.map(f => ({ id: f.id, text: `${f.homeTeam.name} vs ${f.awayTeam.name} ? ${new Date(f.startTime).toLocaleString()}` }))} empty="No issues found" />
      </section>

      <section>
        <h3 className="font-medium mb-2">Fixtures not mapped to bookmakers</h3>
        <List items={unmapped.map(f => ({ id: f.id, text: `${f.homeTeam.name} vs ${f.awayTeam.name}` }))} empty="All fixtures mapped" />
      </section>
    </main>
  );
}

function List({ items, empty }: { items: { id: number, text: string }[]; empty: string }) {
  if (items.length === 0) return <div className="text-sm text-gray-600">{empty}</div>;
  return (
    <ul className="space-y-1 bg-white border rounded p-3">
      {items.map(i => <li key={i.id} className="text-sm">{i.text}</li>)}
    </ul>
  );
}
