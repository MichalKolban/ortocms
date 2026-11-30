# TODO

## 1. Klikalny kafel na listingu

**Co zmienić:**
- `src/app/page.tsx` — zamień `<li>` na `<Link href="/kursy/${course.id}">` owijający cały kafel.
  Usuń osobny link "Szczegóły →" — będzie zbędny.
  Dodaj `cursor-pointer` i upewnij się że `hover:` jest na całym kaflu, nie tylko na linku.

**Wzorzec (Next.js):**
```tsx
<Link href={`/kursy/${course.id}`} className="block border ... hover:border-gray-400">
  ...zawartość kafla...
</Link>
```

---

## 2. Zdjęcie kursu

### Baza danych
- Dodaj kolumnę `image_url text` do tabeli `courses` w Supabase:
  ```sql
  alter table courses add column image_url text;
  ```
- Zaktualizuj `supabase/schema.sql` o tę kolumnę.

### Typ TypeScript
- `src/types/course.ts` — dodaj pole `image_url: string | null`.

### Storage (Supabase)
- Utwórz bucket `course-images` w Supabase Dashboard → Storage.
- Ustaw bucket jako **publiczny** (public read).
- Dodaj politykę upload tylko dla roli `service_role` (lub `authenticated`).

### Panel CMS — formularz dodawania/edycji
- `src/app/admin/kursy/nowy/page.tsx` i `edytuj/page.tsx` — dodaj pole `<input type="file" accept="image/*">`.
- `src/actions/courses.ts` — w `createCourse` i `updateCourse`:
  1. Odczytaj plik z `formData.get("image")`.
  2. Upload do Supabase Storage:
     ```ts
     supabase.storage.from("course-images").upload(fileName, file)
     ```
  3. Pobierz publiczny URL:
     ```ts
     supabase.storage.from("course-images").getPublicUrl(fileName)
     ```
  4. Zapisz `image_url` w tabeli `courses`.
- Przy edycji: jeśli nowy plik nie jest wybrany, zachowaj stary `image_url`.
- Przy usuwaniu kursu: usuń też plik ze Storage.

### Strona publiczna — listing
- `src/app/page.tsx` — dodaj `<img>` lub `<Image>` (next/image) na górze kafla.
  Wymiary: np. `aspect-video` lub stały `h-48`. Fallback gdy `image_url === null`.

### Strona publiczna — szczegóły kursu
- `src/app/kursy/[id]/page.tsx` — dodaj hero image pod nagłówkiem kursu.

### next.config.ts
- Dodaj domenę Supabase Storage do `images.remotePatterns`, żeby `next/image` działał:
  ```ts
  images: {
    remotePatterns: [{ hostname: "jmgyzmbazgxkgfjgqwew.supabase.co" }]
  }
  ```
