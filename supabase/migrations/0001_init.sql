-- =========================================================
-- AgriAdvisor AI — Production Schema (Supabase / PostgreSQL)
-- =========================================================

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------
-- profiles: 1:1 extension of auth.users
-- ---------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- farm_profiles: one farmer can register multiple plots
-- ---------------------------------------------------------
create table if not exists public.farm_profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  farm_name text not null default 'My Farm',
  address_text text not null,
  latitude double precision not null,
  longitude double precision not null,
  land_size_acres numeric(10,2) not null check (land_size_acres > 0),
  soil_type text not null check (soil_type in (
    'alluvial', 'black', 'red', 'laterite', 'arid', 'saline', 'peaty', 'forest', 'other'
  )),
  irrigation_source text not null check (irrigation_source in (
    'canal', 'borewell', 'tank', 'rainfed', 'drip', 'sprinkler', 'other'
  )),
  primary_crops text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_farm_profiles_user_id on public.farm_profiles(user_id);

-- ---------------------------------------------------------
-- advisories: append-only AI advisory log
-- ---------------------------------------------------------
create table if not exists public.advisories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  farm_profile_id uuid references public.farm_profiles(id) on delete set null,
  advisory_type text not null check (advisory_type in ('structured', 'diagnosis', 'weather', 'market')),
  crop_name text not null,
  growth_stage text check (growth_stage in (
    'land_preparation','sowing','germination','vegetative','flowering',
    'fruiting_grain_filling','maturity_harvest','post_harvest'
  )),
  concern_category text check (concern_category in (
    'pest_infestation','disease_symptoms','nutrient_deficiency','soil_health',
    'irrigation_water_management','sowing_planting_timing','weed_management',
    'post_harvest_storage','general_crop_guidance'
  )),
  farmer_input_text text,
  image_url text,
  ai_summary text not null,
  ai_confidence text not null check (ai_confidence in ('low','medium','high')),
  ai_recommended_actions jsonb not null default '[]'::jsonb,
  ai_safety_warnings jsonb not null default '[]'::jsonb,
  follow_up_days integer,
  raw_ai_response jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_advisories_user_id on public.advisories(user_id);
create index if not exists idx_advisories_crop_name on public.advisories(crop_name);
create index if not exists idx_advisories_created_at on public.advisories(created_at desc);

-- ---------------------------------------------------------
-- market_prices: admin-managed reference data
-- ---------------------------------------------------------
create table if not exists public.market_prices (
  id uuid primary key default uuid_generate_v4(),
  crop_name text not null,
  mandi_name text not null,
  state text not null,
  price_per_quintal numeric(10,2) not null check (price_per_quintal > 0),
  recorded_date date not null,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create index if not exists idx_market_prices_crop_mandi on public.market_prices(crop_name, mandi_name);
create index if not exists idx_market_prices_recorded_date on public.market_prices(recorded_date desc);

-- ---------------------------------------------------------
-- weather_cache: 1-per-farm-per-day cached advisory snapshot
-- ---------------------------------------------------------
create table if not exists public.weather_cache (
  id uuid primary key default uuid_generate_v4(),
  farm_profile_id uuid not null references public.farm_profiles(id) on delete cascade,
  forecast_date date not null,
  raw_forecast jsonb not null,
  ai_guidance_note text,
  created_at timestamptz not null default now(),
  unique (farm_profile_id, forecast_date)
);

-- ---------------------------------------------------------
-- updated_at trigger helper
-- ---------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_farm_profiles_updated_at on public.farm_profiles;
create trigger trg_farm_profiles_updated_at
before update on public.farm_profiles
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------
-- Row Level Security (RLS)
-- ---------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.farm_profiles enable row level security;
alter table public.advisories enable row level security;
alter table public.market_prices enable row level security;
alter table public.weather_cache enable row level security;

-- profiles policies
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- farm_profiles policies
drop policy if exists "farm_profiles_select_own" on public.farm_profiles;
create policy "farm_profiles_select_own" on public.farm_profiles
  for select using (auth.uid() = user_id);

drop policy if exists "farm_profiles_insert_own" on public.farm_profiles;
create policy "farm_profiles_insert_own" on public.farm_profiles
  for insert with check (auth.uid() = user_id);

drop policy if exists "farm_profiles_update_own" on public.farm_profiles;
create policy "farm_profiles_update_own" on public.farm_profiles
  for update using (auth.uid() = user_id);

drop policy if exists "farm_profiles_delete_own" on public.farm_profiles;
create policy "farm_profiles_delete_own" on public.farm_profiles
  for delete using (auth.uid() = user_id);

-- advisories policies (append-only: select and insert)
drop policy if exists "advisories_select_own" on public.advisories;
create policy "advisories_select_own" on public.advisories
  for select using (auth.uid() = user_id);

drop policy if exists "advisories_insert_own" on public.advisories;
create policy "advisories_insert_own" on public.advisories
  for insert with check (auth.uid() = user_id);

-- market_prices policies
drop policy if exists "market_prices_select_all_authenticated" on public.market_prices;
create policy "market_prices_select_all_authenticated" on public.market_prices
  for select using (auth.role() = 'authenticated');

drop policy if exists "market_prices_insert_admin_only" on public.market_prices;
create policy "market_prices_insert_admin_only" on public.market_prices
  for insert with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

drop policy if exists "market_prices_update_admin_only" on public.market_prices;
create policy "market_prices_update_admin_only" on public.market_prices
  for update using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

-- weather_cache policies
drop policy if exists "weather_cache_select_own" on public.weather_cache;
create policy "weather_cache_select_own" on public.weather_cache
  for select using (
    exists (
      select 1 from public.farm_profiles fp
      where fp.id = weather_cache.farm_profile_id and fp.user_id = auth.uid()
    )
  );

drop policy if exists "weather_cache_insert_own" on public.weather_cache;
create policy "weather_cache_insert_own" on public.weather_cache
  for insert with check (
    exists (
      select 1 from public.farm_profiles fp
      where fp.id = weather_cache.farm_profile_id and fp.user_id = auth.uid()
    )
  );
