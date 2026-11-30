# Lessons Learned

> Rejestr tylko do dodawania powtarzających się reguł i wzorców. Odczytywany ponownie na początku przez /10x-frame, /10x-research, /10x-plan, /10x-plan-review, /10x-implement, /10x-impl-review.

## Reguły wycieku sekretów i danych prywatnych należą do Hard Rules

- **Kontekst**: Tworzenie AGENTS.md, faza agent-context
- **Problem**: Krytyczna reguła bezpieczeństwa (np. `STRIPE_SECRET_KEY — nigdy NEXT_PUBLIC_`) ląduje w sekcji referencyjnej (Security & Config), skąd agent może ją przeoczyć — model zwraca mniejszą uwagę na środek pliku.
- **Reguła**: Umieszczaj reguły dotyczące wycieku kluczy API i danych prywatnych w Hard Rules, nie w sekcjach referencyjnych (Security & Config, Architecture). Każda reguła zawierająca "nigdy" lub "wyłącznie" w kontekście kluczy API lub danych użytkownika należy na górę pliku.
- **Dotyczy**: all
