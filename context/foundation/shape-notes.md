---
project: "orto CMS"
context_type: greenfield
product_type: web-app
target_scale:
  users: small
  qps: low
  data_volume: small
timeline_budget:
  mvp_weeks: 3
  hard_deadline: null
  after_hours_only: true
created: 2026-11-29
updated: 2026-11-29
checkpoint:
  current_phase: 8
  phases_completed: [1, 2, 3, 4, 5, 6, 7]
  gray_areas_resolved:
    - topic: "buying persona"
      decision: "dentists and orthodontists (professional development)"
    - topic: "status quo"
      decision: "external platform (Eventbrite/Evenea) — switching away"
    - topic: "pain category"
      decision: "platform fees + no branding control + no data ownership"
    - topic: "insight"
      decision: "no simple and affordable ready-made solution found — building own"
    - topic: "course type scope"
      decision: "offline/in-person only for MVP"
    - topic: "buyer auth"
      decision: "guest checkout — email only at purchase, no account required"
    - topic: "CMS auth"
      decision: "email+password, closed panel, 2 admins (owner + 1 non-technical)"
    - topic: "CMS roles"
      decision: "flat — single admin level, both users have full access"
  frs_drafted: 8
  quality_check_status: accepted
---

## Vision & Problem Statement

Gabinet ortodontyczny organizuje kursy doskonalenia zawodowego dla dentystów i ortodontów. Dotychczasowe narzędzie — zewnętrzna platforma eventowa (Eventbrite / Evenea) — generuje prowizje od każdego sprzedanego miejsca, nie daje kontroli nad wyglądem strony kursu, a dane uczestników leżą u zewnętrznego dostawcy, poza zasięgiem właściciela gabinetu.

Właściciel przejrzał rynek i nie znalazł prostego, taniego rozwiązania, które jednocześnie: obsługuje sprzedaż biletów na kursy stacjonarne, daje własny branded landing page, wysyła automatyczne potwierdzenia email i utrzymuje dane uczestników we własnej bazie. Stąd decyzja o budowie własnego, minimalnego systemu.

## User & Persona

### Kupujący (primary)
Dentysta lub ortodonta — specjalista szukający kursów doskonalenia zawodowego. Ląduje na stronie gabinetu, przegląda dostępne kursy stacjonarne (nazwa, opis, data, liczba miejsc), klika „kup teraz", opłaca miejsce przez bramkę płatniczą i oczekuje automatycznego emaila z potwierdzeniem zapisu.

### Administrator (secondary — CMS)
Właściciel gabinetu lub jedna wyznaczona osoba bez kompetencji technicznych. Loguje się do panelu CMS, aby dodawać, edytować i usuwać kursy. Nie wymaga żadnej wiedzy o kodzie — interfejs musi być wystarczająco prosty, żeby osoba nieobeznana z programowaniem mogła nim sprawnie zarządzać.

## Success Criteria

### Primary
- Kupujący może przejść cały flow end-to-end: wejść na stronę kursów, wybrać kurs z wolnymi miejscami, opłacić go przez bramkę, otrzymać email z potwierdzeniem zapisu. Jednocześnie liczba wolnych miejsc w bazie spada o 1.

### Secondary
- Każdy kurs ma dedykowaną podstronę z pełnym opisem (nie tylko listing z kafelkami).

### Guardrails
- Płatność za kurs wyprzedany jest technicznie niemożliwa — bramka jest zablokowana gdy `available_seats = 0`.
- Email potwierdzający wychodzi wyłącznie po odebraniu webhooka sukcesu płatności od Stripe — nigdy wcześniej.
- Dane uczestników (imię, email) są przechowywane wyłącznie we własnej bazie (Supabase) — nie trafiają do żadnego zewnętrznego CRM ani platformy marketingowej.

## Business Logic

Miejsce na kursie jest rezerwowane wyłącznie po webhookowym potwierdzeniu płatności i tylko gdy dostępne miejsca > 0.

Użytkownik wybiera kurs z listingu i inicjuje zakup przez bramkę płatniczą, podając imię i email. System nie rezerwuje miejsca ani nie wysyła żadnej komunikacji w momencie inicjacji płatności — jedynym wyzwalaczem jest webhook sukcesu od bramki. Po odebraniu webhooka system: (1) zmniejsza licznik wolnych miejsc o 1, (2) zapisuje dane uczestnika powiązane z kursem, (3) wysyła email potwierdzający. Jeśli w momencie odbioru webhooka `available_seats = 0` (race condition), zakup jest odrzucany.

Zwroty i anulowania są poza zakresem systemu — obsługiwane ręcznie przez gabinet.

## Non-Functional Requirements

- Strona z listingiem kursów wyświetla się użytkownikowi w czasie postrzeganym jako natychmiastowy przy stabilnym połączeniu — czas do interaktywności < 3 s na łączu 10 Mbps.
- Dane osobowe uczestników (imię, email, przypisanie do kursu) są przetwarzane wyłącznie we własnej bazie i nie są przekazywane żadnej stronie trzeciej poza bramką płatniczą (Stripe) i serwisem email (Resend) w zakresie niezbędnym do realizacji transakcji.
- Strona publiczna z kursami jest funkcjonalna na dwóch ostatnich wersjach głównych przeglądarek: Chrome, Firefox, Safari, Edge.

## Access Control

**Kupujący (strona publiczna):** Zakup jako gość — bez rejestracji, bez konta. Kupujący podaje imię i email wyłącznie w momencie zakupu (obsługiwanego przez bramkę płatniczą). Email służy tylko do wysłania potwierdzenia zapisu.

**Panel CMS (strona administracyjna):** Zamknięty panel dostępny wyłącznie dla dwóch administratorów (właściciel + 1 uprawniona osoba). Logowanie przez email + hasło. Płaski model ról — jeden poziom `admin`, obie osoby mają identyczne, pełne uprawnienia (dodawanie, edycja, usuwanie kursów). Brak publicznej rejestracji.

## Functional Requirements

### Strona publiczna
- FR-001: Kupujący może przeglądać listę kursów stacjonarnych (nazwa, opis skrócony, data, liczba wolnych miejsc). Priority: must-have
  > Socrates: Kontr-argument rozważony: "listing zbędny jeśli gabinet ma 1–2 kursy — można linkować bezpośrednio." Rozwiązanie: zachowano — jeden URL do udostępniania jako hub oferty.
- FR-002: Kupujący może otworzyć dedykowaną podstronę kursu z pełnym opisem. Priority: nice-to-have
  > Socrates: Kontr-argument rozważony: "skoro nice-to-have, wytnij z MVP." Rozwiązanie: zachowano jako nice-to-have — jeśli czas pozwoli w v1; nie blokuje must-have flow.
- FR-003: Kupujący może zakupić miejsce na kursie przez bramkę płatniczą bez zakładania konta. Priority: must-have
  > Socrates: Kontr-argument rozważony: "guest checkout utrudnia zwroty i historię zakupów." Rozwiązanie: zachowano — prostota v1 ważniejsza; faktury i historia to v2.
- FR-004: Kupujący otrzymuje automatyczny email z potwierdzeniem zapisu po pomyślnym potwierdzeniu płatności. Priority: must-have
  > Socrates: Kontr-argument rozważony: "redirect na stronę z podziękowaniem wystarczy, email to dodatkowa integracja." Rozwiązanie: zachowano — email jest kluczowym dowodem zapisu dla kursanta.

### Panel CMS
- FR-005: Administrator może zalogować się do zamkniętego panelu CMS (email + hasło). Priority: must-have
  > Socrates: Kontr-argument rozważony: "zahardkodowane hasło w env wystarczy na v1." Rozwiązanie: zachowano pełne logowanie — wymagana możliwość dodania drugiej osoby bez dotykania kodu.
- FR-006: Administrator może dodać nowy kurs (nazwa, opis, data, liczba miejsc, cena). Priority: must-have
  > Socrates: Kontr-argument rozważony: "Supabase Studio wystarczy na v1." Rozwiązanie: zachowano — CMS panel jest core produktu, musi obsługiwać go osoba niestechniczna.
- FR-007: Administrator może edytować dane istniejącego kursu. Priority: must-have
  > Socrates: Kontr-argument rozważony: "edycja kursu z uczestnikami może powodować problemy (zmiana daty/ceny)." Rozwiązanie: zachowano — ryzyko zmiany danych kursu z zapisami to problem proceduralny, nie techniczny.
- FR-008: Administrator może usunąć kurs. Priority: must-have
  > Socrates: (patrz FR-007 — rozważone łącznie) Zachowano bez blokady technicznej.

## User Stories

### US-01: Zakup miejsca na kursie stacjonarnym

- **Given** kursant (dentysta/ortodonta) na stronie kursu z co najmniej jednym wolnym miejscem
- **When** kliknie „kup teraz", poda email i opłaci przez bramkę płatniczą
- **Then** liczba wolnych miejsc spada o 1 i kursant otrzymuje email z potwierdzeniem zapisu (imię, nazwa kursu, data, miejsce)

#### Acceptance Criteria
- Kurs z `available_seats = 0` nie pozwala uruchomić flow zakupu
- Email wysyłany jest wyłącznie po odebraniu webhooka sukcesu płatności — nigdy wcześniej
- Dane kursanta (imię, email) zapisane są w bazie i powiązane z kursem

## Non-Goals

- **Kursy online (wideo, webinary, zdalne spotkania)** — system obsługuje wyłącznie kursy stacjonarne; żadne materiały cyfrowe ani platformy streamingowe nie są w zakresie v1.
- **Zwroty i anulowanie zapisu przez system** — rezygnacja z kursu odbywa się przez bezpośredni kontakt z gabinetem; system nie obsługuje refundów.
- **Konta kursantów (historia zakupów, profil)** — kursant kupuje jako gość; brak panelu „moje kursy" ani możliwości logowania dla uczestników.
- **Certyfikaty i zaświadczenia generowane przez system** — system nie wydaje żadnych dokumentów potwierdzających uczestnictwo lub ukończenie kursu.
- **Powiadomienia SMS / WhatsApp** — jedynym kanałem komunikacji z kursantem jest email.
- **Natywna aplikacja mobilna (iOS / Android)** — produkt jest aplikacją webową; brak apki natywnej.
- **Integracje z zewnętrznym CRM lub systemem gabinetowym** — dane uczestników pozostają wyłącznie w bazie systemu i nie są eksportowane do żadnej zewnętrznej platformy.

## Quality cross-check
Przeprowadzono 2026-11-29. Wszystkie elementy obecne — brak luk. Status: accepted.

## Forward: tech-stack
_Uwagi przekazane dalej do 10x-tech-stack-selector — nie są częścią PRD._
- Framework frontendowy: Next.js (preferowany)
- Baza danych: Supabase lub odpowiednik (preferowany)
- Bramka płatnicza: Stripe (preferowana, z otwartością na inne)
- Email transakcyjny: Resend (preferowany)
