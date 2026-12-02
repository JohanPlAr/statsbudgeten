import { useMemo, useState } from 'react';
import { hierarchy, treemap, treemapSquarify } from 'd3-hierarchy';
import { budgetAreas, source, totals, type BudgetArea } from './data/budget';

type View = '2027' | '2026';
type TreemapNode = { name: string; value?: number; budgetArea?: BudgetArea; children?: TreemapNode[] };

const formatMkr = new Intl.NumberFormat('sv-SE', { maximumFractionDigits: 0 });
const formatMdkr = new Intl.NumberFormat('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const amount = (mkr: number) => `${formatMdkr.format(mkr / 1000)} mdkr`;
const exactAmount = (mkr: number) => `${formatMkr.format(mkr)} mnkr`;

function App() {
  const [view, setView] = useState<View>('2027');
  const [selectedId, setSelectedId] = useState<number>(6);
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const valueFor = (area: BudgetArea) => view === '2027' ? area.proposed2027 : area.approved2026;
  const shownAreas = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase('sv-SE');
    return budgetAreas.filter((area) => !normalized || `${area.id} ${area.name}`.toLocaleLowerCase('sv-SE').includes(normalized));
  }, [search]);
  const selected = budgetAreas.find((area) => area.id === selectedId) ?? budgetAreas[0];
  const currentTotal = view === '2027' ? totals.proposed2027 : totals.approved2026;
  const largestArea = [...budgetAreas].sort((a, b) => valueFor(b) - valueFor(a))[0];
  const changePercent = (totals.changeOfficial / totals.approved2026) * 100;

  const tiles = useMemo(() => {
    const rootData: TreemapNode = {
      name: 'Statsbudgeten',
      children: shownAreas.map((area) => ({ name: area.name, value: valueFor(area), budgetArea: area })),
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
  }, [shownAreas, view]);

  const onTileKeyDown = (event: React.KeyboardEvent<SVGGElement>, id: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelectedId(id);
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
              <div className="view-tabs" role="group" aria-label="Välj budgetår">
                <button className={view === '2027' ? 'tab active' : 'tab'} onClick={() => setView('2027')} aria-pressed={view === '2027'}>Förslag 2027</button>
                <button className={view === '2026' ? 'tab active' : 'tab'} onClick={() => setView('2026')} aria-pressed={view === '2026'}>Beslutad 2026</button>
              </div>
              <label className="search-box">
                <span className="search-icon" aria-hidden="true">⌕</span>
                <span className="sr-only">Sök bland utgiftsområden</span>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Sök utgiftsområde" />
                {search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Rensa sökning">×</button>}
              </label>
            </div>

            <div className="visual-layout">
              <div className="treemap-wrap">
                <div className="treemap-caption"><span>ANDEL AV STATENS UTGIFTSRAM</span><span>{view === '2027' ? 'FÖRSLAG 2027' : 'BESLUTAD 2026'}</span></div>
                {tiles.length > 0 ? (
                  <svg className="treemap" viewBox="0 0 1000 545" role="group" aria-label={`Proportionell karta över ${shownAreas.length} utgiftsområden, ${view === '2027' ? 'förslag 2027' : 'beslutad budget 2026'}`}>
                    {tiles.map((tile, index) => {
                      const area = tile.data.budgetArea!;
                      const width = tile.x1 - tile.x0;
                      const height = tile.y1 - tile.y0;
                      const large = width > 115 && height > 72;
                      const medium = width > 72 && height > 48;
                      const x = tile.x0 + 13;
                      const y = tile.y0 + 23;
                      return (
                        <g
                          key={area.id}
                          className={`tile tile-${(index % 8) + 1}${selectedId === area.id ? ' selected' : ''}`}
                          role="button"
                          tabIndex={0}
                          aria-label={`${area.id}. ${area.name}: ${exactAmount(valueFor(area))}`}
                          aria-pressed={selectedId === area.id}
                          onClick={() => setSelectedId(area.id)}
                          onKeyDown={(event) => onTileKeyDown(event, area.id)}
                        >
                          <rect x={tile.x0} y={tile.y0} width={Math.max(0, width)} height={Math.max(0, height)} rx="3" />
                          {large && <>
                            <text className="tile-index" x={x} y={y}>{String(area.id).padStart(2, '0')}</text>
                            <text className="tile-label" x={x} y={y + 22}>{area.name}</text>
                            <text className="tile-value" x={x} y={y + 43}>{amount(valueFor(area))}</text>
                          </>}
                          {!large && medium && <>
                            <text className="tile-index" x={x} y={y}>{String(area.id).padStart(2, '0')}</text>
                            <text className="tile-label compact" x={x} y={y + 21}>{area.name.length > 20 ? `${area.name.slice(0, 19)}…` : area.name}</text>
                          </>}
                          {!medium && <title>{area.id}. {area.name} — {exactAmount(valueFor(area))}</title>}
                        </g>
                      );
                    })}
                  </svg>
                ) : <div className="empty-search">Inget utgiftsområde matchar ”{search}”.</div>}
                <div className="chart-footnote"><span className="scale-mark" aria-hidden="true">↗</span> Rutornas yta är proportionell mot beloppet. Små områden visas i listan nedan.</div>
              </div>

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
                <p className="detail-help">Välj en annan ruta eller ett område i listan för att se belopp och jämförelse.</p>
              </aside>
            </div>

            <div className="list-header">
              <div><p className="eyebrow"><span className="eyebrow-line" /> ALLA OMRÅDEN</p><h3>Från störst till minst</h3></div>
              <span className="list-count">{shownAreas.length} AV 27</span>
            </div>
            <div className="area-list">
              {[...shownAreas].sort((a, b) => valueFor(b) - valueFor(a)).slice(0, showAll ? undefined : 8).map((area, index) => {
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
            {shownAreas.length > 8 && <button className="show-more" onClick={() => setShowAll((value) => !value)}>{showAll ? 'Visa färre områden' : `Visa alla ${shownAreas.length} områden`} <span aria-hidden="true">{showAll ? '↑' : '↓'}</span></button>}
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
                <div><span className="source-label">KÄLLA · KONTROLLERAD 2 DEC 2026</span><a href={source.articleUrl} target="_blank" rel="noreferrer">{source.articleTitle}</a><a className="bill-link" href={source.billUrl} target="_blank" rel="noreferrer">Se budgetpropositionen, prop. 2026/27:1 <span aria-hidden="true">↗</span></a></div>
              </div>
              <p className="source-method">Tabell: ”{source.tableTitle}”, belopp i {source.unit}. Totalen 2027 är {exactAmount(totals.proposed2027)}; 2026 är {exactAmount(totals.approved2026)}.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer page-width"><a className="wordmark footer-mark" href="#top"><span className="wordmark-icon" aria-hidden="true"><i /><i /><i /></span><span>stats<span className="wordmark-light">budgeten</span></span></a><span>Data först. Förståelse därefter.</span><a href="#top">Till toppen ↑</a></footer>
    </div>
  );
}

export default App;
