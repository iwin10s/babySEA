-- AI onboarding chat schema.
--
-- Same disclosed MVP scoping decision as 20260730120000_init_schema.sql: Row Level
-- Security is DELIBERATELY left disabled on both tables below. Tenant isolation is
-- enforced entirely in the application layer (see src/lib/db/onboardingProfiles.ts and
-- src/lib/db/onboardingMessages.ts), which always queries through the service-role
-- Supabase client and always filters explicitly by the requesting user's id. The browser
-- is never given a Supabase key capable of reading these tables directly.
--
-- This is a separate, general-purpose profile shape from `business_profiles` — it is
-- populated by the free-form onboarding chat, not the beauty-vertical wizard/scoring
-- engine, and is intentionally not wired into `assessments`.

create table if not exists onboarding_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  company_name text,
  industry text,
  is_cosmetics_industry boolean not null default false,
  country_of_operation text,
  products_or_services text,
  company_size_employees text,
  annual_revenue_range text,
  current_markets_served jsonb not null default '[]',
  export_experience boolean,
  target_expansion_country text,
  expansion_goals text,
  expansion_budget text,
  npra_registered text check (npra_registered in ('yes', 'no', 'not_sure')),
  halal_or_gmp_certified text check (halal_or_gmp_certified in ('yes', 'no', 'not_sure')),
  sg_notification_familiarity text check (sg_notification_familiarity in ('yes', 'no', 'not_sure')),
  source_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists onboarding_profiles_user_id_idx on onboarding_profiles(user_id);

create table if not exists onboarding_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  onboarding_profile_id uuid not null references onboarding_profiles(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists onboarding_messages_user_profile_idx on onboarding_messages(user_id, onboarding_profile_id, created_at);
