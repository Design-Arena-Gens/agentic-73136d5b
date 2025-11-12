import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const sport = await prisma.sport.upsert({
    where: { slug: 'football' },
    update: {},
    create: { name: 'Football', slug: 'football' },
  });

  const comp = await prisma.competition.upsert({
    where: { slug: 'premier-league' },
    update: {},
    create: { name: 'Premier League', slug: 'premier-league', sportId: sport.id },
  });

  const season = await prisma.season.create({
    data: {
      name: '2024/25',
      startDate: new Date('2024-08-01'),
      endDate: new Date('2025-06-15'),
      competitionId: comp.id,
    },
  });

  const [arsenal, chelsea] = await Promise.all([
    prisma.team.upsert({
      where: { slug: 'arsenal' },
      update: {},
      create: { name: 'Arsenal', slug: 'arsenal', sportId: sport.id },
    }),
    prisma.team.upsert({
      where: { slug: 'chelsea' },
      update: {},
      create: { name: 'Chelsea', slug: 'chelsea', sportId: sport.id },
    }),
  ]);

  const venue = await prisma.venue.create({
    data: { name: 'Emirates Stadium', city: 'London', country: 'England' },
  });

  const fixture = await prisma.fixture.create({
    data: {
      competitionId: comp.id,
      seasonId: season.id,
      homeTeamId: arsenal.id,
      awayTeamId: chelsea.id,
      startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      venueId: venue.id,
    },
  });

  const bm = await prisma.bookmaker.upsert({
    where: { slug: 'bet365' },
    update: {},
    create: { name: 'Bet365', slug: 'bet365' },
  });

  const market = await prisma.market.create({
    data: {
      fixtureId: fixture.id,
      bookmakerId: bm.id,
      type: 'MATCH_RESULT',
      status: 'OPEN',
      selections: {
        create: [
          { name: 'Home', code: 'HOME', prices: { create: { decimal: 1.9 } } },
          { name: 'Draw', code: 'DRAW', prices: { create: { decimal: 3.5 } } },
          { name: 'Away', code: 'AWAY', prices: { create: { decimal: 4.2 } } },
        ],
      },
    },
  });

  await prisma.eventMapping.upsert({
    where: { fixtureId_bookmakerId: { fixtureId: fixture.id, bookmakerId: bm.id } },
    update: { status: 'MAPPED', confidence: 0.95 },
    create: { fixtureId: fixture.id, bookmakerId: bm.id, status: 'MAPPED', confidence: 0.95 },
  });

  console.log({ sport, comp, season, fixture, bm, market });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
