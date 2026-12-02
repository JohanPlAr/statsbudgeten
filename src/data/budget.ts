export type BudgetArea = {
  id: number;
  name: string;
  approved2026: number;
  proposed2027: number;
  changeOfficial: number;
};

export const source = {
  year: 2027,
  status: 'Regeringens förslag till utgiftsramar',
  unit: 'miljoner kronor',
  verifiedAt: '2026-12-02',
  articleTitle: 'Budgetpropositionen för 2027 på fem minuter',
  articleUrl: 'https://www.regeringen.se/artiklar/2026/11/budgetpropositionen-for-2027-pa-fem-minuter/',
  billTitle: 'Budgetpropositionen för 2027, prop. 2026/27:1',
  billUrl: 'https://www.regeringen.se/rattsliga-dokument/proposition/2026/11/prop.-2026271',
  tableTitle: 'Förändring av utgiftsramar jämfört med beslutade ramar för 2026',
  note: 'Beloppen är statens utgiftsramar per utgiftsområde, inte hela den offentliga sektorns utgifter. 2026 visar beslutade ramar och 2027 regeringens förslag. Förändringstalen återges som publicerade; avrundning gör att de inte alltid motsvarar differensen mellan de visade heltalen.',
} as const;

// Source: the official table in the Government Offices' 2027 budget-proposition summary article.
// Amounts are in millions of SEK. The reported change is preserved as published.
export const budgetAreas: BudgetArea[] = [
  { id: 1, name: 'Rikets styrelse', approved2026: 21614, proposed2027: 21331, changeOfficial: -283 },
  { id: 2, name: 'Samhällsekonomi och finansförvaltning', approved2026: 22039, proposed2027: 21859, changeOfficial: -179 },
  { id: 3, name: 'Skatt, tull och exekution', approved2026: 15512, proposed2027: 15991, changeOfficial: 479 },
  { id: 4, name: 'Rättsväsendet', approved2026: 94744, proposed2027: 101002, changeOfficial: 6258 },
  { id: 5, name: 'Internationell samverkan', approved2026: 2547, proposed2027: 5213, changeOfficial: 2665 },
  { id: 6, name: 'Försvar och samhällets krisberedskap', approved2026: 225022, proposed2027: 234556, changeOfficial: 9533 },
  { id: 7, name: 'Internationellt bistånd', approved2026: 43653, proposed2027: 45132, changeOfficial: 1479 },
  { id: 8, name: 'Migration', approved2026: 13524, proposed2027: 12734, changeOfficial: -790 },
  { id: 9, name: 'Hälsovård, sjukvård och social omsorg', approved2026: 127707, proposed2027: 128503, changeOfficial: 796 },
  { id: 10, name: 'Ekonomisk trygghet vid sjukdom och funktionsnedsättning', approved2026: 121994, proposed2027: 121357, changeOfficial: -637 },
  { id: 11, name: 'Ekonomisk trygghet vid ålderdom', approved2026: 59322, proposed2027: 57460, changeOfficial: -1862 },
  { id: 12, name: 'Ekonomisk trygghet för familjer och barn', approved2026: 104228, proposed2027: 99934, changeOfficial: -4295 },
  { id: 13, name: 'Integration och jämställdhet', approved2026: 5866, proposed2027: 3764, changeOfficial: -2102 },
  { id: 14, name: 'Arbetsmarknad och arbetsliv', approved2026: 91163, proposed2027: 90594, changeOfficial: -569 },
  { id: 15, name: 'Studiestöd', approved2026: 35788, proposed2027: 36189, changeOfficial: 401 },
  { id: 16, name: 'Utbildning och universitetsforskning', approved2026: 106937, proposed2027: 106947, changeOfficial: 10 },
  { id: 17, name: 'Kultur, medier, trossamfund och fritid', approved2026: 17337, proposed2027: 17233, changeOfficial: -104 },
  { id: 18, name: 'Samhällsplanering, bostadsförsörjning och byggande samt konsumentpolitik', approved2026: 1775, proposed2027: 2071, changeOfficial: 296 },
  { id: 19, name: 'Regional utveckling', approved2026: 4874, proposed2027: 4567, changeOfficial: -307 },
  { id: 20, name: 'Klimat, miljö och natur', approved2026: 19625, proposed2027: 19155, changeOfficial: -470 },
  { id: 21, name: 'Energi', approved2026: 7940, proposed2027: 7640, changeOfficial: -299 },
  { id: 22, name: 'Kommunikationer', approved2026: 106705, proposed2027: 113059, changeOfficial: 6354 },
  { id: 23, name: 'Areella näringar, landsbygd och livsmedel', approved2026: 22567, proposed2027: 22175, changeOfficial: -392 },
  { id: 24, name: 'Näringsliv', approved2026: 8955, proposed2027: 10470, changeOfficial: 1515 },
  { id: 25, name: 'Allmänna bidrag till kommuner', approved2026: 180723, proposed2027: 181861, changeOfficial: 1138 },
  { id: 26, name: 'Statsskuldsräntor m.m.', approved2026: 26955, proposed2027: 30755, changeOfficial: 3800 },
  { id: 27, name: 'Avgiften till Europeiska unionen', approved2026: 54200, proposed2027: 61638, changeOfficial: 7438 },
];

export const totals = {
  approved2026: 1_543_318,
  proposed2027: 1_573_191,
  changeOfficial: 29_873,
} as const;
