-- moneylog database setup.
-- Paste this into Supabase > SQL Editor and run it once.

create table people (
  id        text primary key,   -- 'sasa', 'dova'
  name      text not null,
  timezone  text not null       -- 'Asia/Jakarta', 'Asia/Jayapura'
);

create table expenses (
  id          uuid primary key default gen_random_uuid(),
  person_id   text not null references people(id),
  amount      bigint not null check (amount > 0),  -- whole rupiah
  category    text not null check (category in
    ('food', 'snacks', 'transport', 'groceries',
     'bills', 'health', 'lifestyle', 'other')),
  title       text not null
              check (char_length(trim(title)) between 1 and 60),
  description text,             -- optional, shown in the popup
  spent_date  date not null,    -- the day on that person's clock
  spent_time  time,             -- optional
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index on expenses (spent_date, person_id);

create table checkins (
  person_id   text not null references people(id),
  day         date not null,
  no_spending boolean not null default false,
  created_at  timestamptz not null default now(),
  primary key (person_id, day)
);

-- Supabase also offers a public web API for every table. Row level security
-- with no policies closes that door, so only the app's server gets in.
alter table people   enable row level security;
alter table expenses enable row level security;
alter table checkins enable row level security;

insert into people (id, name, timezone) values
  ('sasa', 'Sasa', 'Asia/Jakarta'),
  ('dova', 'Dova', 'Asia/Jayapura');
