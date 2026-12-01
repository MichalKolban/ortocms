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
  image_url        text,
  schedule         text,
  created_at       timestamptz default now()
);

create table participants (
  id                       uuid primary key default gen_random_uuid(),
  course_id                uuid        not null references courses(id),
  name                     text        not null,
  email                    text        not null,
  pwd_number               text,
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

-- Atomowy dekrement miejsc — zwraca błąd jeśli brak wolnych miejsc
create or replace function decrement_available_seats(p_course_id uuid)
returns void language plpgsql as $$
begin
  update courses
  set available_seats = available_seats - 1
  where id = p_course_id and available_seats > 0;

  if not found then
    raise exception 'no_seats_available' using errcode = 'P0001';
  end if;
end;
$$;
