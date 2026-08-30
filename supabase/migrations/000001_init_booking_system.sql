-- ============================================================================
-- Onboard Tours — Booking system schema, RLS policies, indexes, storage.
-- Run in the Supabase SQL editor (or `supabase db push`).
-- NOTE: `packages` and `bookings` tables currently contain NO seed data.
-- Any demo data must be inserted explicitly and clearly marked as demo.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- packages
-- ---------------------------------------------------------------------------
create table if not exists public.packages (
  id                  uuid primary key default gen_random_uuid(),
  title               text not null,
  slug                text not null unique,
  summary             text not null default '',
  description         text not null default '',
  destination         text not null default '',
  duration            text not null default '',
  price               numeric(12,2) not null check (price >= 0),
  currency            text not null default 'AED',
  capacity            integer not null default 10 check (capacity >= 1),
  included_services   text[] not null default '{}',
  excluded_services   text[] not null default '{}',
  itinerary           jsonb not null default '[]'::jsonb,   -- [{day, title, description}]
  meeting_point       text not null default '',
  important_notes     text not null default '',
  cover_image_url     text not null default '',
  gallery_image_urls  text[] not null default '{}',
  is_published        boolean not null default false,
  is_featured         boolean not null default false,
  is_demo             boolean not null default false,   -- marks clearly-labeled demo data
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

comment on column public.packages.is_demo is
  'Marks demo/placeholder data so it can be filtered or removed. Real packages must set this to false.';

-- Keep updated_at current on update.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_packages_updated on public.packages;
create trigger trg_packages_updated
  before update on public.packages
  for each row execute function public.touch_updated_at();

-- Speed up public listing + admin queries.
create index if not exists idx_packages_published_featured on public.packages (is_published, is_featured);
create index if not exists idx_packages_destination on public.packages (destination);

-- ---------------------------------------------------------------------------
-- bookings
-- ---------------------------------------------------------------------------
create table if not exists public.bookings (
  id                        uuid primary key default gen_random_uuid(),
  booking_reference         text not null unique,
  package_id                uuid not null references public.packages(id) on delete restrict,
  customer_name             text not null,
  customer_email            text not null,
  customer_phone            text not null,
  travelers_count           integer not null check (travelers_count >= 1),
  travel_date               date not null,
  customer_notes            text not null default '',
  subtotal                  numeric(12,2) not null check (subtotal >= 0),
  total_amount              numeric(12,2) not null check (total_amount >= 0),
  currency                  text not null default 'AED',
  status                    text not null default 'pending'
                              check (status in ('pending','payment_processing','paid','cancelled','failed','refunded')),
  stripe_checkout_session_id text,
  stripe_payment_intent_id   text,
  payment_status             text,
  paid_amount               numeric(12,2),
  paid_at                   timestamptz,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

drop trigger if exists trg_bookings_updated on public.bookings;
create trigger trg_bookings_updated
  before update on public.bookings
  for each row execute function public.touch_updated_at();

create index if not exists idx_bookings_status on public.bookings (status);
create index if not exists idx_bookings_package on public.bookings (package_id);
create index if not exists idx_bookings_travel_date on public.bookings (travel_date);
create index if not exists idx_bookings_created on public.bookings (created_at desc);
create index if not exists idx_bookings_session on public.bookings (stripe_checkout_session_id);
-- Unique so a given checkout session can never create two bookings.
create unique index if not exists idx_bookings_session_unique
  on public.bookings (stripe_checkout_session_id) where stripe_checkout_session_id is not null;

-- ---------------------------------------------------------------------------
-- admin_otp_codes
-- ---------------------------------------------------------------------------
create table if not exists public.admin_otp_codes (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  code_hash   text not null,
  expires_at  timestamptz not null,
  attempts    integer not null default 0,
  used_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists idx_admin_otp_email on public.admin_otp_codes (email, created_at desc);

-- ---------------------------------------------------------------------------
-- admin_sessions
-- ---------------------------------------------------------------------------
create table if not exists public.admin_sessions (
  id                 uuid primary key default gen_random_uuid(),
  email              text not null,
  session_token_hash text not null unique,
  expires_at         timestamptz not null,
  created_at         timestamptz not null default now(),
  last_used_at       timestamptz not null default now()
);

create index if not exists idx_admin_sessions_email on public.admin_sessions (email);
create index if not exists idx_admin_sessions_created on public.admin_sessions (created_at desc);

-- ---------------------------------------------------------------------------
-- package_images (optional separate image registry)
-- ---------------------------------------------------------------------------
create table if not exists public.package_images (
  id            uuid primary key default gen_random_uuid(),
  package_id    uuid not null references public.packages(id) on delete cascade,
  storage_path  text not null,
  public_url    text not null,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now()
);

create index if not exists idx_package_images_package on public.package_images (package_id, sort_order);

-- ===========================================================================
-- ROW LEVEL SECURITY
-- ===========================================================================
alter table public.packages       enable row level security;
alter table public.bookings       enable row level security;
alter table public.admin_otp_codes enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.package_images enable row level security;

-- --- packages: public read (published only; demo shown but clearly marked) ---
drop policy if exists "enable read for all published" on public.packages;
create policy "enable read for all published"
  on public.packages for select
  using (is_published = true);

-- Package writes are admin-only (via Edge Function with service role).
-- Block direct package writes from anon/authenticated by default (no policies).

-- --- bookings: public may CREATE (a booking request) but not read/update ---
drop policy if exists "enable insert for public bookings" on public.bookings;
create policy "enable insert for public bookings"
  on public.bookings for insert
  with check (true);

-- --- admin_otp_codes / admin_sessions: no public access; Edge Function only ---

-- --- package_images: public read published packages' images ---
drop policy if exists "enable read package images for published" on public.package_images;
create policy "enable read package images for published"
  on public.package_images for select
  using (
    exists (
      select 1 from public.packages p
      where p.id = package_images.package_id and p.is_published = true
    )
  );

-- ===========================================================================
-- ADMIN AUTHORIZATION (server-side gate)
-- ===========================================================================
-- Single source of truth for who is allowed to be an administrator.
-- The Edge Functions check this constant in addition to RLS where relevant.
create or replace function public.is_authorized_admin_email(target text)
returns boolean language sql stable as $$
  select lower(target) = 'info@onboard-tours.com';
$$;

-- ===========================================================================
-- CAPACITY RESERVATION (atomic, race-safe)
-- ===========================================================================
create or replace function public.reserve_package_capacity(
  p_package_id uuid,
  p_travelers integer
) returns jsonb language plpgsql as $$
declare
  v_capacity integer;
  v_booked   bigint;
begin
  select capacity into v_capacity from public.packages where id = p_package_id for update;
  if v_capacity is null then
    return jsonb_build_object('ok', false, 'message', 'Package not found.');
  end if;

  select coalesce(sum(travelers_count), 0)
    into v_booked
    from public.bookings
    where package_id = p_package_id
      and status in ('pending', 'payment_processing', 'paid');

  if (v_booked + p_travelers) > v_capacity then
    return jsonb_build_object('ok', false, 'message', 'Sorry, this package does not have enough seats left.');
  end if;

  return jsonb_build_object('ok', true, 'remaining', v_capacity - v_booked);
end $$;

revoke all on function public.reserve_package_capacity(uuid, integer) from anon, authenticated;
grant execute on function public.reserve_package_capacity(uuid, integer) to service_role;

-- ===========================================================================
-- STORAGE
-- ===========================================================================
insert into storage.buckets (id, name, public)
values ('package-photos', 'package-photos', true)
on conflict (id) do nothing;

-- Public read: anyone can view images (so published packages' photos render).
drop policy if exists "public read package photos" on storage.objects;
create policy "public read package photos"
  on storage.objects for select
  using (bucket_id = 'package-photos');

-- Admin-only write/delete is enforced in the Edge Function (service role bypasses RLS).
-- No anonymous/authenticated upload policies are created for this bucket.

-- ---------------------------------------------------------------------------
-- Revoke default privileges (defense in depth): ensure service role is the
-- only principal allowed to mutate admin tables. Public role only gets what
-- the policies above grant.
-- ---------------------------------------------------------------------------
revoke all on table public.admin_otp_codes from anon, authenticated;
revoke all on table public.admin_sessions from anon, authenticated;
