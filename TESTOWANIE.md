# Jak przetestować zakup kursu

Strona dla uczestników: **https://ortocms.vercel.app**

---

## Krok 1 — Przeglądaj kursy

Wejdź na https://ortocms.vercel.app i przejrzyj dostępne szkolenia. Każdy kafelek pokazuje zdjęcie, datę, godziny i liczbę wolnych miejsc. Kursy bez wolnych miejsc są przyciemnione i nie można ich kupić.

---

## Krok 2 — Otwórz kurs

Kliknij kafelek który Cię interesuje. Przejdziesz na stronę z pełnym opisem szkolenia, harmonogramem i formularzem.

---

## Krok 3 — Wypełnij formularz

Zanim przejdziesz do płatności, wypełnij trzy pola:

- **Imię i nazwisko** — Twoje dane
- **Adres email** — na ten adres dostaniesz potwierdzenie
- **Numer PWZ** — 7-cyfrowy numer prawa wykonywania zawodu (np. `1234567`)

Wszystkie pola są obowiązkowe. Numer PWZ musi mieć dokładnie 7 cyfr.

Następnie kliknij **„Kup teraz"**.

---

## Krok 4 — Zapłać przez Stripe

Trafisz na stronę płatności. Twój email jest już wpisany. Podaj dane karty.

> **To jest wersja testowa — żadne pieniądze nie zostaną pobrane.**
> Użyj poniższych danych zamiast prawdziwej karty.

Na stronie Stripe wybierz metodę płatności **„Karta"**, a następnie wpisz poniższe dane testowe:

| Pole | Wpisz |
|---|---|
| Numer karty | `4242 4242 4242 4242` |
| Data ważności | `12/29` |
| CVC | `123` |
| Kod pocztowy | `00001` |

---

## Krok 5 — Co się dzieje po zakupie

- Wracasz na stronę kursu z napisem „Płatność zakończona"
- Na Twój email trafia wiadomość z potwierdzeniem (imię, nazwa kursu, data, kwota)
- Liczba wolnych miejsc na kursie zmniejsza się o 1

---

## Scenariusze do sprawdzenia

**Ostatnie miejsce** — kurs „Ortodoncja dziecięca — wstęp" (20 września 2027) ma ustawione jedno wolne miejsce. Przy kursie widnieje napis „Ostatnie miejsce" w kolorze pomarańczowym. Po zakupie kurs staje się wyprzedany.

**Wyprzedany kurs** — po zakupie powyższego kursu wróć na stronę główną. Kafelek ma przyciemnione zdjęcie, a przycisk zmienia się na „Wyprzedane".

**Porzucony koszyk** — zamknij okno Stripe bez płacenia. Miejsce na kursie nie jest wtedy zajęte — rezerwacja następuje dopiero po potwierdzeniu płatności.

