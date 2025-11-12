import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
const MARKET_TYPES = ['MATCH_RESULT', 'OVER_UNDER', 'HANDICAP'] as const;

async function createMarket(formData: FormData) {
  'use server';
  const fixtureId = Number(formData.get('fixtureId'));
  const bookmakerId = Number(formData.get('bookmakerId'));
  const type = String(formData.get('type'));
  const line = formData.get('line') ? Number(formData.get('line')) : null;
  if (!fixtureId || !bookmakerId || !type) return;
  await prisma.market.create({ data: { fixtureId, bookmakerId, type, line } });
  revalidatePath('/markets');
}

async function addPrice(formData: FormData) {
  'use server';
  const selectionId = Number(formData.get('selectionId'));
  const decimal = Number(formData.get('decimal'));
  if (!selectionId || !decimal) return;
  await prisma.price.create({ data: { selectionId, decimal } });
  revalidatePath('/markets');
}

async function addSelections(formData: FormData) {
  'use server';
  const marketId = Number(formData.get('marketId'));
  if (!marketId) return;
  await prisma.selection.createMany({
    data: [
      { marketId, name: 'Home', code: 'HOME' },
      { marketId, name: 'Draw', code: 'DRAW' },
      { marketId, name: 'Away', code: 'AWAY' },
    ],
  });
  revalidatePath('/markets');
}

export default async function MarketsPage() {
  const [markets, fixtures, bookmakers] = await Promise.all([
    prisma.market.findMany({ include: { selections: { include: { prices: true } }, fixture: { include: { homeTeam: true, awayTeam: true } }, bookmaker: true }, orderBy: { id: 'desc' } }),
    prisma.fixture.findMany({ include: { homeTeam: true, awayTeam: true } }),
    prisma.bookmaker.findMany(),
  ]);

  return (
    <main className="space-y-6">
      <h2 className="text-xl font-semibold">Markets & Pre-match Pricing</h2>

      <form action={createMarket} className="grid grid-cols-1 md:grid-cols-6 gap-2 bg-white p-4 rounded border">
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
        <select name="type" className="border rounded px-3 py-2" required>
          {MARKET_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <input type="number" step="0.5" name="line" placeholder="Line (optional)" className="border rounded px-3 py-2" />
        <button className="bg-brand-600 text-white rounded px-4 py-2">Create Market</button>
      </form>

      <div className="space-y-4">
        {markets.map((m) => (
          <div key={m.id} className="bg-white border rounded p-4">
            <div className="flex items-center justify-between">
              <div className="font-medium">{m.fixture.homeTeam.name} vs {m.fixture.awayTeam.name} ? {m.bookmaker.name} ? {m.type}{m.line !== null ? ` (${m.line})` : ''}</div>
              <form action={addSelections}><input type="hidden" name="marketId" value={m.id} /><button className="text-sm bg-gray-100 border rounded px-2 py-1">Add 1X2</button></form>
            </div>
            <div className="mt-2 grid md:grid-cols-3 gap-2">
              {m.selections.map((s) => (
                <div key={s.id} className="border rounded p-3">
                  <div className="text-sm font-medium">{s.name}</div>
                  <div className="text-xs text-gray-600">{s.code}</div>
                  <div className="mt-2 text-sm">Latest: {s.prices[0]?.decimal ?? '-'}</div>
                  <form action={addPrice} className="mt-2 flex gap-2">
                    <input type="hidden" name="selectionId" value={s.id} />
                    <input name="decimal" type="number" min="1.01" step="0.01" placeholder="Decimal" className="border rounded px-2 py-1" />
                    <button className="text-sm bg-brand-600 text-white rounded px-2">Add</button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
