# TODO

## ✅ 1. Klikalny kafel na listingu — ZROBIONE

## ✅ 2. Zdjęcie kursu — ZROBIONE

---

## 3. Wyszarzenie kafla dla kursu wyprzedanego

**Co zmienić:**

### `src/app/page.tsx` — karta na listingu
- Gdy `available_seats === 0`: cały `<Link>` dostaje zmniejszoną opacity (`opacity-60`) i `pointer-events-none cursor-default`, żeby nie był klikalny.
- Opcjonalnie: dodaj szarą nakładkę lub zmień zdjęcie na desaturowane (`grayscale`).

### `src/app/kursy/[id]/page.tsx` — strona kursu
- Przycisk "Kup teraz" jest już `disabled` i wyszarzony (`disabled:bg-[#BECDD8]`).
- Sprawdzić czy nie warto też wyszarzyć całego bloku ceny/przycisku lub dodać baner "Brak wolnych miejsc".
