import { useMemo, useState } from 'react';
import { hierarchy, treemap, treemapSquarify } from 'd3-hierarchy';
import { budgetAreas, source, totals, type BudgetArea } from './data/budget';
import {
  appropriationSource,
  appropriationSourceUrl,
  appropriationTotalsTkr,
  appropriationsByArea,
  type Appropriation,
} from './data/appropriations';
import { countrySpending } from './data/country-spending';

type View = '2027' | '2026';
type TreemapNode = { name: string; value?: number; budgetArea?: BudgetArea; appropriation?: Appropriation; children?: TreemapNode[] };

const formatMkr = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 0 });
const formatMdkr = new Intl.NumberFormat('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const amount = (mkr: number) => `${formatMdkr.format(mkr / 1000)} mdkr`;
const exactAmount = (mkr: number) => `${formatMkr.format(mkr)} mnkr`;
const amountTkr = (tkr: number) => tkr >= 1_000_000
  ? `${formatMdkr.format(tkr / 1_000_000)} mdkr`
  : `${formatMkr.format(tkr / 1000)} mnkr`;
const exactAmountTkr = (tkr: number) => `${formatMkr.format(tkr)} tkr`;

function App() {
  const [view, setView] = useState<View>('2027');
  const [selectedId, setSelectedId] = useState<number>(6);
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [drilldown, setDrilldown] = useState(false);
  const [selectedAppropriationCode, setSelectedAppropriationCode] = useState('1:1');
  const [selectedCountrySectorId, setSelectedCountrySectorId] = useState<(typeof countrySpending)[number]['id']>('municipalities');

  const valueFor = (area: BudgetArea) => view === '2027' ? area.proposed2027 : area.approved2026;
  const shownAreas = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase('sv-SE');
    return budgetAreas.filter((area) => !normalized || `${area.id} ${area.name}`.toLocaleLowerCase('sv-SE').includes(normalized));
  }, [search]);
  const selected = budgetAreas.find((area) => area.id === selectedId) ?? budgetAreas[0];
  const areaAppropriations = appropriationsByArea[selected.id] ?? [];
  const shownAppropriations = areaAppropriations.filter((item) =>
    !search.trim() || `${item.code} ${item.name}`.toLocaleLowerCase('sv-SE').includes(search.trim().toLocaleLowerCase('sv-SE')),
  );
  const selectedAppropriation = areaAppropriations.find((item) => item.code === selectedAppropriationCode) ?? areaAppropriations[0];
  const selectedAreaExactTkr = appropriationTotalsTkr[selected.id];
  const selectedCountrySector = countrySpending.find((sector) => sector.id === selectedCountrySectorId) ?? countrySpending[0];
  const largestCountrySectorTkr = Math.max(...countrySpending.map((sector) => sector.amountTkr));
  const largestCountryItemTkr = Math.max(1, ...selectedCountrySector.items.map((item) => item.amountTkr));
  const currentTotal = view === '2027' ? totals.proposed2027 : totals.approved2026;
  const largestArea = [...budgetAreas].sort((a, b) => valueFor(b) - valueFor(a))[0];
  const changePercent = (totals.changeOfficial / totals.approved2026) * 100;

  const tiles = useMemo(() => {
    const rootData: TreemapNode = {
      name: drilldown ? selected.name : 'Statsbudgeten',
      children: drilldown
        ? shownAppropriations.map((item) => ({ name: item.name, value: item.amountTkr, appropriation: item }))
        : shownAreas.map((area) => ({ name: area.name, value: valueFor(area), budgetArea: area })),
    };
    const root = hierarchy<TreemapNode>(rootData).sum((node) => node.value ?? 0);
    return treemap<TreemapNode>()
      .tile(treemapSquarify)
      .size([1000, 545])
      .paddingInner(5)
      .round(true)(root)
      .leaves();
  // valueFor depends on the selected budget year.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drilldown, selected.name, shownAppropriations, shownAreas, view]);

  const onTileKeyDown = (event: React.KeyboardEvent<SVGGElement>, areaId?: number, appropriationCode?: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (drilldown && appropriationCode) setSelectedAppropriationCode(appropriationCode);
      else if (areaId) setSelectedId(areaId);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Statsbudgeten, till startsidan">
          <span className="wordmark-icon" aria-hidden="true"><i /><i /><i /></span>
          <span>stats<span className="wordmark-light">budgeten</span></span>
        </a>
        <nav className="top-links" aria-label="Huvudmeny">
          <a href="#utforska">Utforska</a>
          <a href="#hela-landet">Hela landet</a>
          <a href="#om-budgeten">Om budgeten</a>
        </nav>
        <span className="year-chip"><span className="status-dot" /> Budgetförslag · 2027</span>
      </header>

      <main id="top">
        <section className="intro page-width">
          <div className="intro-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> EN KARTA ÖVER STATENS PENGAR</p>
            <h1>Vart tar<br /><em>pengarna vägen?</em></h1>
            <p className="intro-lede">En miljard här. En miljard där. Utforska hur Sveriges föreslagna statsbudget för 2027 fördelas — och upptäck hur stora skillnaderna faktiskt är.</p>
            <a className="text-link" href="#utforska">Börja utforska <span aria-hidden="true">↓</span></a>
          </div>
          <div className="intro-stamp" aria-label="27 utgiftsområden">
            <span className="stamp-number">27</span>
            <span className="stamp-caption">utgifts-<br />områden</span>
            <span className="stamp-orbit" aria-hidden="true">✳</span>
          </div>
          <div className="intro-index" aria-hidden="true">01 — 27<br />SEK / 2027</div>
        </section>

        <section className="budget-section" id="utforska">
          <div className="page-width">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-line" /> FÖRDELNINGEN</p>
                <h2>Hela budgeten,<br className="mobile-break" /> <em>i en bild.</em></h2>
              </div>
              <p className="section-aside">Varje ruta är ett utgiftsområde.<br />Större ruta = större andel av budgeten.</p>
            </div>

            <div className="metrics" aria-label="Nyckeltal för budgeten">
              <article className="metric metric-primary">
                <span className="metric-label">Utgiftsram {view === '2027' ? '2027 · förslag' : '2026 · beslutad'}</span>
                <strong>{amount(currentTotal)}</strong>
                <span className="metric-foot">statens utgiftsramar totalt</span>
              </article>
              <article className="metric">
                <span className="metric-label">Förändring från 2026</span>
                <strong className="metric-change">+{amount(totals.changeOfficial)}</strong>
                <span className="metric-foot">+{formatMdkr.format(changePercent)} % jämfört med beslutade ramar</span>
              </article>
              <article className="metric">
                <span className="metric-label">Största utgiftsområde</span>
                <strong className="metric-name">{largestArea.name}</strong>
                <span className="metric-foot">{amount(valueFor(largestArea))} · {((valueFor(largestArea) / currentTotal) * 100).toLocaleString('sv-SE', { maximumFractionDigits: 1 })} % av ramen</span>
              </article>
            </div>

            <div className="viz-toolbar">
              {drilldown ? (
                <button className="back-to-areas" onClick={() => { setDrilldown(false); setSearch(''); setShowAll(false); }}>← Hela budgeten</button>
              ) : (
                <div className="view-tabs" role="group" aria-label="Välj budgetår">
                  <button className={view === '2027' ? 'tab active' : 'tab'} onClick={() => setView('2027')} aria-pressed={view === '2027'}>Förslag 2027</button>
                  <button className={view === '2026' ? 'tab active' : 'tab'} onClick={() => setView('2026')} aria-pressed={view === '2026'}>Beslutad 2026</button>
                </div>
              )}
              <label className="search-box">
                <span className="search-icon" aria-hidden="true">⌕</span>
                <span className="sr-only">{drilldown ? 'Sök bland anslag' : 'Sök bland utgiftsområden'}</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={drilldown ? 'Sök bland anslag' : 'Sök utgiftsområde'} />
                {search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Rensa sökning">×</button>}
              </label>
            </div>

            <div className="visual-layout">
              <div className="treemap-wrap">
                <div className="treemap-caption">
                  <span>{drilldown ? `ANSLAG I UTGIFTSOMRÅDE ${String(selected.id).padStart(2, '0')}` : 'ANDEL AV STATENS UTGIFTSRAM'}</span>
                  <span>{drilldown ? 'FÖRSLAG 2027 · TKR' : view === '2027' ? 'FÖRSLAG 2027' : 'BESLUTAD 2026'}</span>
                </div>
                {tiles.length > 0 ? (
                  <svg className="treemap" viewBox="0 0 1000 545" role="group" aria-label={drilldown
                    ? `Proportionell karta över ${shownAppropriations.length} anslag i ${selected.name}, förslag 2027`
                    : `Proportionell karta över ${shownAreas.length} utgiftsområden, ${view === '2027' ? 'förslag 2027' : 'beslutad budget 2026'}`}>
                    {tiles.map((tile, index) => {
                      const area = tile.data.budgetArea;
                      const appropriation = tile.data.appropriation;
                      const code = appropriation?.code ?? area?.id.toString() ?? '';
                      const label = appropriation?.name ?? area?.name ?? '';
                      const value = appropriation ? amountTkr(appropriation.amountTkr) : area ? amount(valueFor(area)) : '';
                      const exactValue = appropriation ? exactAmountTkr(appropriation.amountTkr) : area ? exactAmount(valueFor(area)) : '';
                      const selectedTile = appropriation
                        ? selectedAppropriation?.code === appropriation.code
                        : area?.id === selectedId;
                      const width = tile.x1 - tile.x0;
                      const height = tile.y1 - tile.y0;
                      const large = width > 115 && height > 72;
                      const medium = width > 72 && height > 48;
                      const x = tile.x0 + 13;
                      const y = tile.y0 + 23;
                      return (
                        <g
                          key={appropriation ? `${selected.id}-${appropriation.code}` : area?.id}
                          className={`tile tile-${(index % 8) + 1}${selectedTile ? ' selected' : ''}`}
                          role="button"
                          tabIndex={0}
                          aria-label={drilldown
                            ? `${appropriation?.code}. ${label}: ${exactValue}`
                            : `${area?.id}. ${label}: ${exactValue}`}
                          aria-pressed={selectedTile}
                          onClick={() => appropriation ? setSelectedAppropriationCode(appropriation.code) : area && setSelectedId(area.id)}
                          onKeyDown={(event) => onTileKeyDown(event, area?.id, appropriation?.code)}
                        >
                          <rect x={tile.x0} y={tile.y0} width={Math.max(0, width)} height={Math.max(0, height)} rx="3" />
                          {large && <>
                            <text className="tile-index" x={x} y={y}>{drilldown ? code : String(area?.id).padStart(2, '0')}</text>
                            <text className="tile-label" x={x} y={y + 22}>{label}</text>
                            <text className="tile-value" x={x} y={y + 43}>{value}</text>
                          </>}
                          {!large && medium && <>
                            <text className="tile-index" x={x} y={y}>{drilldown ? code : String(area?.id).padStart(2, '0')}</text>
                            <text className="tile-label compact" x={x} y={y + 21}>{label.length > 20 ? `${label.slice(0, 19)}…` : label}</text>
                          </>}
                          {!medium && <title>{drilldown ? `${code}. ` : `${area?.id}. `}{label} — {exactValue}</title>}
                        </g>
                      );
                    })}
                  </svg>
                ) : <div className="empty-search">Inget {drilldown ? 'anslag' : 'utgiftsområde'} matchar ”{search}”.</div>}
                <div className="chart-footnote"><span className="scale-mark" aria-hidden="true">↗</span> Rutornas yta är proportionell mot beloppet. Små poster visas i listan nedan.</div>
              </div>

              {drilldown && selectedAppropriation ? (
                <aside className="detail-card" aria-live="polite">
                  <div className="detail-topline"><span>ANSLAG {selectedAppropriation.code} · UO {selected.id}</span><span className="detail-dot" /></div>
                  <h3>{selectedAppropriation.name}</h3>
                  <div className="detail-amount">{amountTkr(selectedAppropriation.amountTkr)}</div>
                  <span className="detail-exact">{exactAmountTkr(selectedAppropriation.amountTkr)}</span>
                  <div className="detail-rule" />
                  <div className="comparison-row"><span>Andel av {selected.name}</span><strong>{formatMdkr.format((selectedAppropriation.amountTkr / selectedAreaExactTkr) * 100)} %</strong></div>
                  <div className="change-box">
                    <span>UTGIFTSOMRÅDETS FÖRSLAG 2027</span>
                    <strong>{exactAmountTkr(selectedAreaExactTkr)}</strong>
                  </div>
                  <a className="annex-link" href={appropriationSourceUrl(selected.id)} target="_blank" rel="noreferrer">Öppna officiell tabell <span aria-hidden="true">↗</span></a>
                  <p className="detail-help">Beloppen avser regeringens förslag för 2027 och anges i tusental kronor.</p>
                </aside>
              ) : drilldown ? (
                <aside className="detail-card"><p className="detail-help">Inget anslag matchar sökningen. Rensa sökfältet för att visa poster igen.</p></aside>
              ) : (
                <aside className="detail-card" aria-live="polite">
                  <div className="detail-topline"><span>UTGIFTSOMRÅDE {String(selected.id).padStart(2, '0')}</span><span className="detail-dot" /></div>
                  <h3>{selected.name}</h3>
                  <div className="detail-amount">{amount(view === '2027' ? selected.proposed2027 : selected.approved2026)}</div>
                  <span className="detail-exact">{exactAmount(view === '2027' ? selected.proposed2027 : selected.approved2026)}</span>
                  <div className="detail-rule" />
                  <div className="comparison-row"><span>Beslutad ram 2026</span><strong>{amount(selected.approved2026)}</strong></div>
                  <div className="comparison-row"><span>Förslag 2027</span><strong>{amount(selected.proposed2027)}</strong></div>
                  <div className="change-box">
                    <span>FÖRÄNDRING ENLIGT TABELLEN</span>
                    <strong className={selected.changeOfficial >= 0 ? 'positive' : 'negative'}>{selected.changeOfficial > 0 ? '+' : ''}{formatMkr.format(selected.changeOfficial)} mnkr</strong>
                  </div>
                  <button className="drilldown-link" onClick={() => {
                    setView('2027');
                    setSearch('');
                    setShowAll(false);
                    setSelectedAppropriationCode(areaAppropriations[0]?.code ?? '');
                    setDrilldown(true);
                  }}>Visa anslag för 2027 <span aria-hidden="true">→</span></button>
                  <p className="detail-help">Visar förslagna anslag enligt områdets officiella budgettabell.</p>
                </aside>
              )}
            </div>

            <div className="list-header">
              <div><p className="eyebrow"><span className="eyebrow-line" /> {drilldown ? `UTGIFTSOMRÅDE ${selected.id} · ANSLAG` : 'ALLA OMRÅDEN'}</p><h3>{drilldown ? selected.name : 'Från störst till minst'}</h3></div>
              <span className="list-count">{drilldown ? `${shownAppropriations.length} AV ${areaAppropriations.length} ANSLAG` : `${shownAreas.length} AV 27`}</span>
            </div>
            <div className="area-list">
              {drilldown
                ? [...shownAppropriations].sort((a, b) => b.amountTkr - a.amountTkr).slice(0, showAll ? undefined : 8).map((item) => (
                  <button className={`area-row${selectedAppropriation?.code === item.code ? ' row-selected' : ''}`} key={item.code} onClick={() => setSelectedAppropriationCode(item.code)}>
                    <span className="row-rank">{item.code}</span>
                    <span className="row-name">{item.name}</span>
                    <span className="row-track" aria-hidden="true"><span style={{ width: `${(item.amountTkr / Math.max(1, ...shownAppropriations.map((entry) => entry.amountTkr))) * 100}%` }} /></span>
                    <span className="row-value">{amountTkr(item.amountTkr)}</span>
                    <span className="row-change">{formatMdkr.format((item.amountTkr / selectedAreaExactTkr) * 100)}%</span>
                  </button>
                ))
                : [...shownAreas].sort((a, b) => valueFor(b) - valueFor(a)).slice(0, showAll ? undefined : 8).map((area, index) => {
                  const value = valueFor(area);
                  return (
                    <button className={`area-row${selectedId === area.id ? ' row-selected' : ''}`} key={area.id} onClick={() => setSelectedId(area.id)}>
                      <span className="row-rank">{String(index + 1).padStart(2, '0')}</span>
                      <span className="row-name">{area.name}</span>
                      <span className="row-track" aria-hidden="true"><span style={{ width: `${(value / Math.max(...shownAreas.map(valueFor))) * 100}%` }} /></span>
                      <span className="row-value">{amount(value)}</span>
                      <span className={`row-change ${area.changeOfficial >= 0 ? 'positive' : 'negative'}`}>{area.changeOfficial > 0 ? '+' : ''}{formatMkr.format(area.changeOfficial)}</span>
                    </button>
                  );
                })}
            </div>
            {(drilldown ? shownAppropriations.length : shownAreas.length) > 8 && <button className="show-more" onClick={() => setShowAll((value) => !value)}>{showAll ? 'Visa färre poster' : `Visa alla ${drilldown ? shownAppropriations.length : shownAreas.length} ${drilldown ? 'anslag' : 'områden'}`} <span aria-hidden="true">{showAll ? '↑' : '↓'}</span></button>}
          </div>
        </section>

        <section className="country-section" id="hela-landet">
          <div className="page-width">
            <div className="section-heading country-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-line" /> UTANFÖR STATSBUDGETEN</p>
                <h2>Hela landet,<br className="mobile-break" /> <em>i samma bild.</em></h2>
              </div>
              <p className="section-aside">Tre nationella mått för 2025.<br />Klicka för att se innehållet bakom summan.</p>
            </div>

            <p className="country-intro">Kommuner och regioner står för stora delar av välfärdens verksamhet. Pensioner är en annan stor pengaström. Beloppen nedan visar <strong>hela landets nivå</strong> — inte enskilda kommuner, regioner eller personer.</p>

            <div className="country-metrics" role="group" aria-label="Välj nationellt kostnadsmått">
              {countrySpending.map((sector) => (
                <button
                  key={sector.id}
                  className={`country-metric${selectedCountrySector.id === sector.id ? ' country-metric-selected' : ''}`}
                  onClick={() => setSelectedCountrySectorId(sector.id)}
                  aria-pressed={selectedCountrySector.id === sector.id}
                >
                  <span className="country-metric-label">{sector.name}</span>
                  <strong>{amountTkr(sector.amountTkr)}</strong>
                  <span className="country-measure">{sector.measure}</span>
                  <span className="country-track" aria-hidden="true"><span style={{ width: `${(sector.amountTkr / largestCountrySectorTkr) * 100}%` }} /></span>
                </button>
              ))}
            </div>

            <div className="country-detail" aria-live="polite">
              <div className="country-detail-heading">
                <div>
                  <p className="eyebrow"><span className="eyebrow-line" /> {selectedCountrySector.measure.toLocaleUpperCase('sv-SE')}</p>
                  <h3>{selectedCountrySector.name} <em>i hela Sverige.</em></h3>
                </div>
                <strong className="country-total">{amountTkr(selectedCountrySector.amountTkr)}</strong>
              </div>

              {selectedCountrySector.items.length > 0 ? (
                <div className="country-breakdown" aria-label={`Nationell fördelning: ${selectedCountrySector.name}`}>
                  {selectedCountrySector.items.map((item) => (
                    <div className="country-breakdown-row" key={item.id}>
                      <span className="country-breakdown-name">{item.name}</span>
                      <span className="country-breakdown-track" aria-hidden="true"><span style={{ width: `${(item.amountTkr / largestCountryItemTkr) * 100}%` }} /></span>
                      <strong>{amountTkr(item.amountTkr)}</strong>
                      <span className="country-share">{formatMdkr.format((item.amountTkr / selectedCountrySector.amountTkr) * 100)} %</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="pension-detail">
                  <span className="pension-symbol" aria-hidden="true">↗</span>
                  <p><strong>483 miljarder kronor betalades ut under 2025</strong> av Pensionsmyndigheten. Det här är myndighetens totala utbetalningar av pensioner och relaterade förmåner — inte bara allmän pension.</p>
                </div>
              )}

              <div className="country-source">
                <span className="source-icon" aria-hidden="true">↗</span>
                <div>
                  <span className="source-label">OFFICIELL KÄLLA · RIKET · 2025</span>
                  <a href={selectedCountrySector.sourceUrl} target="_blank" rel="noreferrer">{selectedCountrySector.sourceLabel}</a>
                  <span className="country-source-note">{selectedCountrySector.unitNote} {selectedCountrySector.note}</span>
                </div>
              </div>
            </div>

            <p className="country-caveat">Viktigt: detta är separata nationella mått — inte en ny totalsumma för ”Sveriges budget”. Kommuner och regioner redovisas med SCB:s bruttokostnader; pensioner med Pensionsmyndighetens utbetalningar. Redovisningssätten skiljer sig och flöden mellan offentliga aktörer kan överlappa, så beloppen ska inte summeras med varandra eller med statsbudgetens 2027-förslag.</p>
          </div>
        </section>

        <section className="method-section" id="om-budgeten">
          <div className="page-width method-grid">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> BRA ATT VETA</p>
              <h2>En budget är<br /><em>inte hela bilden.</em></h2>
            </div>
            <div className="method-copy">
              <p>Det här är statens utgiftsramar — alltså tak för hur mycket som får användas inom 27 områden. De är inte samma sak som alla utgifter i Sverige: kommuner, regioner och pensionssystemet vid sidan av statens budget ingår inte här.</p>
              <p>2027 års belopp är ett <strong>budgetförslag</strong>, inte ett slutligt utfall. Förslaget utgår i huvudsak från 2026 års beslutade ramar med justeringar. Förändringstalen visas som de publicerats i källtabellen; avrundning gör att de i vissa fall skiljer sig från differensen mellan de visade beloppen.</p>
              <div className="source-card">
                <span className="source-icon" aria-hidden="true">↗</span>
                <div><span className="source-label">KÄLLA · KONTROLLERAD {appropriationSource.verifiedAt}</span><a href={source.articleUrl} target="_blank" rel="noreferrer">{source.articleTitle}</a><a className="bill-link" href={source.billUrl} target="_blank" rel="noreferrer">Se budgetpropositionen, prop. 2026/27:1 <span aria-hidden="true">↗</span></a></div>
              </div>
              <p className="source-method">Översikten använder tabellen ”{source.tableTitle}” i {source.unit}. Detaljnivån visar samtliga anslag från {appropriationSource.table} i respektive officiell bilaga till prop. 2026/27:1. Detaljbeloppen anges i {appropriationSource.unit} och summerar till respektive bilagetotal. Totalen 2027 är {exactAmount(totals.proposed2027)}; 2026 är {exactAmount(totals.approved2026)}.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer page-width"><a className="wordmark footer-mark" href="#top"><span className="wordmark-icon" aria-hidden="true"><i /><i /><i /></span><span>stats<span className="wordmark-light">budgeten</span></span></a><span>Data först. Förståelse därefter.</span><a href="#top">Till toppen ↑</a></footer>
    </div>
  );
}

export default App;
