# Statsbudgeten — pengar i rörelse

En svensk, lättbegriplig visualisering av statens budget: var pengarna kommer ifrån, vart de går och hur stora skillnaderna mellan utgiftsområdena faktiskt är.

## Arbetsinstruktioner för bygget

Använd den här README-filen som projektets produktbrief och arbetsordning. Bygg appen stegvis och uppdatera detta dokument när ett steg är färdigt. Prioritera begriplighet, korrekthet och jämförbarhet framför mängden data.

### 1. Källor och faktakrav

- Börja med budgetpropositionen för 2027, eftersom projektets ingångskälla är regeringens artikel [Budgetpropositionen för 2027 på fem minuter](https://www.regeringen.se/artiklar/2026/11/budgetpropositionen-for-2027-pa-fem-minuter/).
- Hämta exakta belopp från propositionens officiella tabeller/bilagor, inte från avrundade sammanfattningar om tabellvärden finns.
- Spara källa, URL, budgetår, enhet, hämt-/kontrolldatum och eventuell definition med varje datamängd. Visa källan nära visualiseringen.
- Hitta aldrig på, extrapolera eller presentera platshållarvärden som fakta. Om en post inte går att verifiera ska den märkas tydligt som saknad/ej verifierad.
- Skilj på statens inkomster, utgifter, utgiftsområden, myndigheters anslag och bredare offentliga finanser. Blanda inte ihop dem i samma total.
- Förklara om belopp är budgeterade, föreslagna eller utfall, och om de anges i löpande priser.

### 2. Målgrupp och upplevelse

- Appens gränssnitt ska vara på svenska.
- Hjälp en nyfiken person att förstå statsbudgeten utan förkunskaper.
- Den viktigaste visuella egenskapen är storleksskillnad: yta/längd ska vara proportionell mot belopp. Små poster måste fortfarande gå att hitta och läsa.
- Ge användaren möjlighet att byta år när jämförbara och verifierade år finns.
- Visa belopp i miljarder kronor som standard, med exaktare värde i detaljvy.
- Förklara begrepp och begränsningar i korta, tydliga texter.

### 3. Implementationsordning

1. Skapa ett körbart webbprojekt med en enkel, responsiv struktur.
2. Bygg en första översikt som gör beloppsskillnader tydliga, med interaktion för att välja eller söka utgiftsposter.
3. Lägg data i en separat, typad datamodell med metadata och verifierbar källhänvisning.
4. Lägg endast in belopp som kunnat spåras till officiell källa. Om källdata ännu inte finns lokalt: gör en tydlig tom-/källstatusvy, inte fejkdata.
5. Lägg till tillgänglighet, mobilanpassning, metodförklaring och källor.
6. Kör bygg-/typkontroller och dokumentera hur appen startas.

### 4. Designriktning

- Redaktionell, saklig och varm visualisering snarare än ett generiskt admin-gränssnitt.
- Tydlig typografisk hierarki, luft, diskret färgpalett och konsekvent formatering av svenska kronor.
- Prioritera en proportionell treemap-/stapellösning innan mer komplicerade flödesdiagram. Ett flöde får bara antyda faktiska samband om de stöds av källdata.
- Interaktioner ska fungera med tangentbord och ha synliga fokuslägen. Färg får inte vara enda bärare av information.

### 5. Definition av klart

- Projektet går att installera, starta och bygga enligt instruktioner.
- Visualiseringen förklarar vad den jämför och hur yta/längd motsvarar belopp.
- Varje visat budgetbelopp har en spårbar officiell källa och rätt år/status/enhet.
- Databegränsningar och metod är synliga; saknade uppgifter förväxlas inte med noll.
- Gränssnittet fungerar på mobil och kan användas utan mus.

## Genomfört — första versionen

- Responsiv React/Vite-app med svensk redaktionell form och tangentbordsvänliga kontroller.
- Proportionell treemap för alla 27 utgiftsområden, sökning, detaljpanel och sorterad jämförelselista.
- Ett extra drill-down-lager från varje utgiftsområde till samtliga anslag i regeringens budgetförslag för 2027. Varje anslag har kod, namn, belopp, andel av området och länk till rätt officiell bilaga.
- Anslagsbeloppen är inlästa från tabell 1.1 ”Anslagsbelopp” i var och en av de 27 officiella områdesbilagorna. De anges i tusental kronor. En integritetskontroll säkerställer att posterna summerar exakt till bilagans publicerade totalsumma.
- En separat nationell 2025-vy visar kommunernas verksamhetskostnader, regionernas verksamhetskostnader och Pensionsmyndighetens utbetalningar. SCB-värdena väljs endast för ”Riket”; appen innehåller inga värden per kommun eller region.
- Kommuner: 965 126 877 tkr i bruttokostnader; uppdelat i sju nationella verksamhetsområden från SCB:s tabell KostnDR. Regioner: 689 874 mnkr i bruttokostnader; uppdelat i fyra nationella huvudposter från tabell KostnDRLT. Pensioner: 483 mdkr i Pensionsmyndighetens samlade utbetalningar 2025.
- Dessa 2025-mått hålls åtskilda från statsbudgetens 2027-förslag. De använder olika redovisningsbegrepp och ska inte summeras till en ny ”total offentlig budget”. SCB:s kostnadsaggregat kan omfatta flöden mellan offentliga aktörer; pensionstotalen omfattar myndighetens utbetalningar av pensioner och relaterade förmåner.
- Växling mellan beslutade utgiftsramar 2026 och föreslagna ramar 2027.
- Officiella tabellvärden inlagda i miljoner kronor. Totalerna är 1 543 318 mnkr för 2026 och 1 573 191 mnkr för förslaget 2027.
- Förändringstal bevaras som publicerade. De kan avvika med 1 mnkr från subtraktion av visade heltal på grund av avrundning i källtabellen.
- Källor: regeringens [sammanfattning med tabellen](https://www.regeringen.se/artiklar/2026/11/budgetpropositionen-for-2027-pa-fem-minuter/) och [budgetpropositionen prop. 2026/27:1](https://www.regeringen.se/rattsliga-dokument/proposition/2026/11/prop.-2026271). Kontrollerad 2026-12-02.
- Drill-down-datan är enbart förslaget 2027. Om användaren öppnar anslagsnivån från 2026-vyn växlar appen tydligt till förslag 2027; inga anslagssiffror för 2026 uppskattas eller återanvänds.
- Källor för 2025-vyn: SCB:s [Kostnader och intäkter för kommuner (KostnDR)](https://www.statistikdatabasen.scb.se/pxweb/sv/ssd/START__OE__OE0107__OE0107B/KostnDR/) och [Kostnader och intäkter för regioner (KostnDRLT)](https://www.statistikdatabasen.scb.se/pxweb/sv/ssd/START__OE__OE0107__OE0107D/KostnDRLT/), båda filtrerade till Riket och 2025. Pensionsdata: Pensionsmyndighetens [rapport om felaktiga utbetalningar](https://www.pensionsmyndigheten.se/nyheter-och-press/pressrum/ny-rapport-skattar-att-1-6-av-483-miljarder-kronor-betalas-ut-fel); kontrollerad 2026-12-02.

## Köra lokalt

Installera beroenden med `npm install`. Starta utvecklingsservern med `npm run dev`. Kontrollera produktionsbygget med `npm run build`.

## Publicera på GitHub Pages

Projektet är konfigurerat för repositoryt `JohanPlAr/statsbudgeten` och publiceras på [johanplar.github.io/statsbudgeten](https://johanplar.github.io/statsbudgeten/). Workflow-filen `.github/workflows/deploy.yml` bygger och publicerar appen automatiskt vid push till `main`, eller manuellt via GitHub Actions.

Första gången behöver Pages aktiveras i GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions**. Därefter visar workflow-körningen länken till den publicerade webbplatsen. GitHub Actions bygger med `npm run build:pages`, som ställer in rätt sökväg för projektwebbplatsens resurser. Vanlig lokal utveckling fortsätter använda `npm run dev` och `npm run build`.

## Avgränsningar och nästa steg

Appen visar utgiftsramar, anslag och separata nationella kostnads-/utbetalningsmått, inte inkomster eller flöden från enskilda skatteintäkter till specifika verksamheter. Lägg till sådana samband först när jämförbar officiell källdata har hittats. Nästa steg är att lägga till inkomstsidan som en separat vy, med tydlig metodbeskrivning och utan att antyda öronmärkning där den inte finns.
