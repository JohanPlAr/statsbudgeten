import type { Appropriation } from './appropriation-types';
import { appropriations1to8 } from './appropriations-1-8';
import { appropriations9to15 } from './appropriations-9-15';
import { appropriations16 } from './appropriations-16';
import { appropriations17to27 } from './appropriations-17-27';

export type { Appropriation } from './appropriation-types';

export const appropriationsByArea: Record<number, Appropriation[]> = {
  ...appropriations1to8,
  ...appropriations9to15,
  ...appropriations16,
  ...appropriations17to27,
};

export const appropriationTotalsTkr: Record<number, number> = {
  1: 21330986,
  2: 21859496,
  3: 15991342,
  4: 101001838,
  5: 5212641,
  6: 234555614,
  7: 45131854,
  8: 12734107,
  9: 128503121,
  10: 121356871,
  11: 57460145,
  12: 99933519,
  13: 3764260,
  14: 90593964,
  15: 36188874,
  16: 106946784,
  17: 17233411,
  18: 2070704,
  19: 4567201,
  20: 19155227,
  21: 7640433,
  22: 113058515,
  23: 22175007,
  24: 10470374,
  25: 181861055,
  26: 30755200,
  27: 61638270,
};

for (const [areaId, appropriationRows] of Object.entries(appropriationsByArea)) {
  const expectedTotal = appropriationTotalsTkr[Number(areaId)];
  const extractedTotal = appropriationRows.reduce((total, row) => total + row.amountTkr, 0);
  if (extractedTotal !== expectedTotal) {
    throw new Error(`Anslagsbeloppen för utgiftsområde ${areaId} summerar inte till tabellens total.`);
  }
}

const propositionAssets = 'https://www.regeringen.se/contentassets/8fc046c8c0af47b487c3263425c3780a/';
const annexSlugs: Record<number, string> = {
  1: 'rikets-styrelse',
  2: 'samhallsekonomi-och-finansforvaltning',
  3: 'skatt-tull-och-exekution',
  4: 'rattsvasendet',
  5: 'internationell-samverkan',
  6: 'forsvar-och-samhallets-krisberedskap',
  7: 'internationellt-bistand',
  8: 'migration',
  9: 'halsovard-sjukvard-och-social-omsorg',
  10: 'ekonomisk-trygghet-vid-sjukdom-och-funktionsnedsattning',
  11: 'ekonomisk-trygghet-vid-alder',
  12: 'ekonomisk-trygghet-for-familjer-och-barn',
  13: 'integration-och-jamstalldhet',
  14: 'arbetsmarknad-och-arbetsliv',
  15: 'studiestod',
  16: 'utbildning-och-universitetsforskning',
  17: 'kultur-medier-trossamfund-och-fritid',
  18: 'samhallsplanering-bostadsforsorjning-och-byggande-samt-konsumentpolitik',
  19: 'regional-utveckling',
  20: 'klimat-miljo-och-natur',
  21: 'energi',
  22: 'kommunikationer',
  23: 'areella-naringar-landsbygd-och-livsmedel',
  24: 'naringsliv',
  25: 'allmanna-bidrag-till-kommuner',
  26: 'statsskuldsrantor-m.m.',
  27: 'avgiften-till-europeiska-unionen',
};

export const appropriationSourceUrl = (areaId: number) =>
  `${propositionAssets}utgiftsomrade-${areaId}-${annexSlugs[areaId]}.pdf`;

// Amounts are in thousands of SEK and reproduce each annex's “Anslagsbelopp” table.
export const appropriationSource = {
  year: 2027,
  status: 'Regeringens budgetförslag',
  unit: 'tusental kronor',
  table: 'Tabell 1.1 — Anslagsbelopp',
  verifiedAt: '2026-12-02',
} as const;
