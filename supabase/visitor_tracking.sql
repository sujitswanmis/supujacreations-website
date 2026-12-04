-- 1st-Party Visitor Tracking Schema for SuPuja Creations
-- Run this once in Supabase Dashboard -> SQL Editor

create table if not exists public.website_visitors (
  visitor_id text primary key,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  visit_count integer not null default 1,
  total_page_views integer not null default 0,
  total_duration_seconds integer not null default 0,
  first_referrer text,
  first_utm_source text,
  first_utm_medium text,
  first_utm_campaign text,
  last_country text,
  last_region text,
  last_city text,
  last_device text,
  last_browser text,
  last_os text,
  last_lead_id text,
  lead_name text,
  lead_phone text
);

create table if not exists public.website_page_views (
  id uuid primary key,
  visitor_id text not null references public.website_visitors(visitor_id) on delete cascade,
  session_id text not null,
  page_path text not null,
  page_title text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  country text,
  region text,
  city text,
  device text,
  browser text,
  os text,
  screen_size text,
  duration_seconds integer not null default 0,
  max_scroll_percent integer not null default 0,
  is_repeat_visitor boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.website_events (
  id bigserial primary key,
  visitor_id text not null references public.website_visitors(visitor_id) on delete cascade,
  session_id text not null,
  page_path text not null,
  event_name text not null,
  event_label text,
  event_meta jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_website_visitors_last_seen
  on public.website_visitors (last_seen_at desc);

create index if not exists idx_website_page_views_created_at
  on public.website_page_views (created_at desc);

create index if not exists idx_website_page_views_visitor_created
  on public.website_page_views (visitor_id, created_at desc);

create index if not exists idx_website_page_views_path
  on public.website_page_views (page_path);

create index if not exists idx_website_events_created_at
  on public.website_events (created_at desc);

create index if not exists idx_website_events_visitor
  on public.website_events (visitor_id);

-- Lock down public anon access; server-side routes use SUPABASE_SERVICE_ROLE_KEY
alter table public.website_visitors enable row level security;
alter table public.website_page_views enable row level security;
alter table public.website_events enable row level security;
