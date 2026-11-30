-- orto CMS schema
-- Uruchom w: Supabase Dashboard → SQL Editor

create table courses (
  id               uuid primary key default gen_random_uuid(),
  name             text        not null,
  description      text,
  date             timestamptz not null,
  total_seats      int         not null check (total_seats > 0),
  available_seats  int         not null check (available_seats >= 0),
  price            int         not null check (price > 0), -- w groszach (PLN * 100)
  created_at       timestamptz default now()
);

create table participants (
  id                       uuid primary key default gen_random_uuid(),
  course_id                uuid        not null references courses(id),
  name                     text        not null,
  email                    text        not null,
  stripe_payment_intent_id text        not null unique,
  created_at               timestamptz default now()
);

-- Publiczny odczyt kursów (strona publiczna)
alter table courses enable row level security;
create policy "courses_public_read" on courses
  for select using (true);

-- Uczestnicy tylko przez service role (webhook Stripe)
alter table participants enable row level security;
-- brak polityki SELECT/INSERT dla anon — dostęp tylko przez service role key
