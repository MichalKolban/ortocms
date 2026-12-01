# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Kupujący (primary):** Dentysta lub ortodonta szukający kursów doskonalenia zawodowego. Ląduje na stronie gabinetu, przegląda dostępne kursy stacjonarne, klika "kup teraz", opłaca miejsce przez bramkę płatniczą i oczekuje automatycznego emaila z potwierdzeniem.

**Administrator (secondary):** Właściciel gabinetu lub jedna wyznaczona osoba bez kompetencji technicznych. Zarządza kursami przez panel CMS — dodaje, edytuje, usuwa.

## Product Purpose

Własny, markowy system sprzedaży biletów na stacjonarne kursy doskonalenia zawodowego organizowane przez gabinet ortodontyczny. Zastępuje zewnętrzne platformy eventowe (Eventbrite / Evenea), eliminując prowizje od sprzedaży i odzyskując dane uczestników we własnej bazie.

Sukces: kupujący przechodzi kompletny flow end-to-end — wybiera kurs, płaci, dostaje email z potwierdzeniem; dane uczestnika zapisane we własnej bazie.

## Positioning

Jedyne rozwiązanie dopasowane do tego gabinetu: branded strona kursu, brak prowizji od sprzedaży, dane uczestników wyłącznie we własnej bazie, prosty CMS dla osoby niestechnicznej.

## Constraints

- Dane osobowe uczestników nie mogą trafiać do zewnętrznych CRM ani platform marketingowych poza bramką płatniczą i serwisem email (zakres niezbędny do transakcji).
- Płatność za kurs wyprzedany jest technicznie niemożliwa — `available_seats = 0` blokuje bramkę.
- Email potwierdzający wysyłany wyłącznie po potwierdzeniu sukcesu płatności od bramki.
- Panel CMS zamknięty — płaski model ról, brak publicznej rejestracji.

## Voice

Polski. Profesjonalny, ale bezpośredni — ton odpowiedni dla środowiska medycznego.

## Terminology

- Kurs / kursy — stacjonarne szkolenia doskonalenia zawodowego
- Kupujący / kursant — uczestnik (dentysta, ortodonta)
- Administrator — właściciel gabinetu lub wyznaczona osoba zarządzająca CMS
- Wolne miejsca / brak miejsc — dostępność kursu
- Panel CMS — zamknięty panel administracyjny
