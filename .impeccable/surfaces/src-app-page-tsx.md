---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

## Direction contract

THESIS: Strona to zaproszenie do przestrzeni o standardzie kliniki premium — czysta biel z klinicznym turkusem, przestronne jak gabinet, każdy kurs jako zaplanowana sesja profesjonalna. Odmawia siatki ogłoszeniowej na neutralnym tle.

OWN-WORLD: Ground: #FFFFFF. Nav/heading: #1A3A4A (ciemny łupek). Akcent kliniczny: #3E9BB5 (turkus, wyłącznie duże/pogrubione elementy i obramowania). Dostępność: #2D8A4E / #C85B00 / #B83333. Typografia: Lexend (zmienna CSS --font-lexend) — załadowany przez next/font/google, przyłożony do wrappera strony publicznej. Ramki kart 1px border #E8ECEF, hover border teal. Karty na białym tle, 3-kolumnowy grid.

STORY: Dentysta lub ortodonta wchodzi, widzi profesjonalny listing kursów z datami i cenami natychmiast widocznymi, klika kurs, który pasuje do jego kalendarza i registruje się.

FIRST VIEWPORT: Wąski header (h-14) border-b #E8ECEF, lewa: "Gabinet Ortodontyczny" text-sm, prawa: pill "Doskonalenie zawodowe" w turkusie. Poniżej: main max-w-7xl, h1 "Szkolenia stacjonarne" text-3xl/4xl font-semibold #1A3A4A, podtytuł text-lg #4E6778. Grid 3 kolumny (lg), 2 (sm), 1 (xs). Każda karta: image aspect-[3/2] cover, body z datą (tracking-widest uppercase #0F6880), tytułem (font-semibold #1A3A4A), opisem line-clamp-2, footer border-t z kolorową dostępnością i bold ceną.

FORM: grounded (Klinika Premium) — rejestr safer, wybrany bezpośrednio przez użytkownika. seed:d610705c2eec4923

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
