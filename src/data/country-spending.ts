export type CountrySpendingItem = {
  id: string;
  name: string;
  amountTkr: number;
};

export type CountrySpendingSector = {
  id: 'municipalities' | 'regions' | 'pensions';
  name: string;
  measure: string;
  amountTkr: number;
  unitNote: string;
  sourceLabel: string;
  sourceUrl: string;
  items: CountrySpendingItem[];
  note: string;
};

const scbTableBase = 'https://www.statistikdatabasen.scb.se/pxweb/sv/ssd/START__OE__OE0107__';

export const countrySpending: CountrySpendingSector[] = [
  {
    id: 'municipalities',
    name: 'Kommuner',
    measure: 'Bruttokostnader · Riket · 2025',
    amountTkr: 965_126_877,
    unitNote: 'SCB:s riksaggregat omfattar samtliga kommuner, inte enskilda kommuner.',
    sourceLabel: 'SCB · Kostnader och intäkter för kommuner, tabell KostnDR',
    sourceUrl: `${scbTableBase}OE0107B/KostnDR/`,
    items: [
      { id: 'politics', name: 'Politisk verksamhet', amountTkr: 8_865_598 },
      { id: 'infrastructure', name: 'Infrastruktur och skydd', amountTkr: 79_175_868 },
      { id: 'culture', name: 'Kultur och fritid', amountTkr: 45_813_733 },
      { id: 'education', name: 'Pedagogisk verksamhet', amountTkr: 419_527_259 },
      { id: 'care', name: 'Vård och omsorg', amountTkr: 361_556_199 },
      { id: 'targeted', name: 'Särskilt riktade insatser', amountTkr: 13_476_494 },
      { id: 'business', name: 'Affärsverksamhet', amountTkr: 36_711_725 },
    ],
    note: 'Bruttokostnad i löpande priser. Summan omfattar egentlig verksamhet och affärsverksamhet. Delposterna kan skilja sig från tabellens avrundade total med 1 tkr.',
  },
  {
    id: 'regions',
    name: 'Regioner',
    measure: 'Bruttokostnader · Riket · 2025',
    amountTkr: 689_874_000,
    unitNote: 'SCB:s riksaggregat omfattar samtliga regioner, inklusive Region Gotland.',
    sourceLabel: 'SCB · Kostnader och intäkter för regioner, tabell KostnDRLT',
    sourceUrl: `${scbTableBase}OE0107D/KostnDRLT/`,
    items: [
      { id: 'health', name: 'Hälso- och sjukvård', amountTkr: 524_446_000 },
      { id: 'development', name: 'Utbildning, kultur, trafik och regional utveckling', amountTkr: 64_755_000 },
      { id: 'services', name: 'Serviceverksamheter', amountTkr: 99_344_000 },
      { id: 'adjustments', name: 'Jämförelsestörande poster', amountTkr: 1_328_000 },
    ],
    note: 'Bruttokostnad i löpande priser. Tabellen redovisar beloppen i mnkr, avrundade till hela miljoner; därför skiljer sig summan av delposterna från totalen med 1 mnkr.',
  },
  {
    id: 'pensions',
    name: 'Pensioner',
    measure: 'Utbetalningar från Pensionsmyndigheten · 2025',
    amountTkr: 483_000_000,
    unitNote: 'Nationell myndighetstotal; ingen kommun- eller regionuppdelning används.',
    sourceLabel: 'Pensionsmyndigheten · Ny rapport skattar att 1,6 av 483 miljarder kronor betalas ut fel',
    sourceUrl: 'https://www.pensionsmyndigheten.se/nyheter-och-press/pressrum/ny-rapport-skattar-att-1-6-av-483-miljarder-kronor-betalas-ut-fel',
    items: [],
    note: 'Pensionsmyndighetens totala utbetalningar av pensioner och relaterade förmåner. Det är ett utbetalningsmått, inte en konsoliderad utgiftspost i statens budget. Omfattningen skiljer sig från SCB:s bruttokostnader för kommuner och regioner.',
  },
];

const sumInTkr = (items: CountrySpendingItem[]) => items.reduce((sum, item) => sum + item.amountTkr, 0);
const roundingAllowanceTkr: Record<CountrySpendingSector['id'], number> = {
  municipalities: 1,
  regions: 1_000_000,
  pensions: 0,
};

for (const sector of countrySpending) {
  if (sector.items.length === 0) continue;
  const difference = Math.abs(sumInTkr(sector.items) - sector.amountTkr);
  if (difference > roundingAllowanceTkr[sector.id]) {
    throw new Error(`Underposterna för ${sector.name} matchar inte den publicerade riksaggregat-totalen.`);
  }
}
