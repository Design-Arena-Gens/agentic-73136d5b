export default function Page() {
  return (
    <main className="space-y-6">
      <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { href: '/competitions', title: 'Competitions', desc: 'Leagues, tournaments and seasons' },
          { href: '/teams', title: 'Teams', desc: 'Clubs, national teams, rosters' },
          { href: '/players', title: 'Players', desc: 'Athlete profiles and metadata' },
          { href: '/fixtures', title: 'Fixtures', desc: 'Events with time, venue and participants' },
          { href: '/mappings', title: 'Mappings', desc: 'Map internal events to bookmakers' },
          { href: '/markets', title: 'Markets & Pricing', desc: 'Market classification and pre-match odds' },
          { href: '/audits', title: 'Audits', desc: 'Detect and resolve data issues' }
        ].map((c) => (
          <a key={c.href} href={c.href} className="rounded-lg border bg-white p-4 hover:shadow transition">
            <div className="font-medium">{c.title}</div>
            <div className="text-sm text-gray-600">{c.desc}</div>
          </a>
        ))}
      </section>
    </main>
  );
}
