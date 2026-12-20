-- BabySEA MVP schema.
--
-- IMPORTANT: Row Level Security is DELIBERATELY left disabled on every table
-- below. This is a disclosed MVP scoping decision, not an oversight: tenant
-- isolation is enforced entirely in the application layer (see
-- src/lib/db/*.ts), which always queries through the service-role Supabase
-- client and always filters explicitly by the requesting user's id. The
-- browser is never given a Supabase key capable of reading these tables
-- directly, so RLS would be redundant defense-in-depth at this stage, not
-- the primary control. If this app ever queries these tables from the
-- browser, RLS must be enabled first.

create table if not exists business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sector text not null default 'beauty_personal_care',
  home_market text not null default 'Malaysia',
  service_format text not null,
  product_category text not null,
  price_positioning text not null,
  capital_available_sgd numeric not null,
  monthly_revenue_sgd numeric not null,
  priority text not null,
  created_at timestamptz not null default now()
);

create index if not exists business_profiles_user_id_idx on business_profiles(user_id);

create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_profile_id uuid references business_profiles(id) on delete set null,
  market_id text not null,
  score int not null,
  verdict_label text not null,
  why_it_works jsonb not null default '[]',
  why_capped jsonb not null default '[]',
  what_would_improve jsonb not null default '[]',
  grounded_facts_used jsonb not null default '[]',
  data_disclaimer text,
  source text not null check (source in ('gemini', 'rules_fallback')),
  created_at timestamptz not null default now()
);

create index if not exists assessments_user_id_idx on assessments(user_id);
create index if not exists assessments_user_market_idx on assessments(user_id, market_id);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  market_id text not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_user_market_idx on chat_messages(user_id, market_id, created_at);
