-- Experience Yachts — core platform schema.
--
-- The live Supabase project already holds a `yachts` table (migrated from
-- Webflow). This migration is written to be additive: tables are created only
-- if missing and new yacht columns are added with `add column if not exists`.
-- Review against the live schema before applying (`supabase db diff`).
--
-- Money is stored as integer cents everywhere.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('customer', 'owner', 'broker', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.commission_type as enum ('margin_percent', 'flat_fee', 'markup_on_owner_rate');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.booking_status as enum (
    'pending', 'deposit_paid', 'paid_in_full', 'completed', 'cancelled', 'refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.discount_kind as enum ('percent', 'flat');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.chat_sender as enum ('customer', 'bot', 'broker', 'josh');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.inquiry_kind as enum ('multi_day', 'chef_dining', 'catering', 'drinks', 'general');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.place_kind as enum ('sandbar', 'destination', 'restaurant', 'overnight_spot');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- Profiles (the spec's `users` table; Supabase auth owns auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'customer',
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

-- Role lookups used by RLS. SECURITY DEFINER so policies on `profiles` itself
-- don't recurse.
create or replace function public.current_user_role()
returns public.user_role
language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce(public.current_user_role() = 'admin', false) $$;

-- New auth users get a customer profile. Roles are only ever raised by admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  ref record;
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;

  -- A referral code entered at signup credits the referrer on that boat.
  -- Credit amount is still to be decided with Josh, so it starts at 0.
  select id, referrer_id, yacht_id into ref
  from public.referral_codes
  where code = upper(new.raw_user_meta_data ->> 'referral_code');
  if found and ref.referrer_id <> new.id then
    insert into public.referral_credits (referral_code_id, referrer_id, yacht_id, referred_user_id)
    values (ref.id, ref.referrer_id, ref.yacht_id, new.id)
    on conflict (referred_user_id) do nothing;
  end if;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users may edit their own name/phone but never their role. Not SECURITY
-- DEFINER, so current_user is the caller: the SQL console and service role
-- (used to promote the first admin) are not blocked.
create or replace function public.prevent_role_self_escalation()
returns trigger
language plpgsql set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and current_user in ('anon', 'authenticated')
     and not public.is_admin() then
    raise exception 'only admins can change roles';
  end if;
  return new;
end $$;

drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard
  before update on public.profiles
  for each row execute function public.prevent_role_self_escalation();

-- ---------------------------------------------------------------------------
-- Brokers
-- ---------------------------------------------------------------------------
create table if not exists public.brokers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  display_name text not null,
  commission_type public.commission_type not null,
  -- margin_percent: percent of margin (20 = 20%); flat_fee: cents per booking.
  rate numeric(12, 2) not null default 0 check (rate >= 0),
  -- Broker's personal markup over the wholesale rate is not stored; the floor
  -- for negotiation is yachts.wholesale_rate.
  wholesale_access boolean not null default false,
  referral_slug text unique,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.current_broker_id()
returns uuid
language sql stable security definer set search_path = public
as $$ select id from public.brokers where user_id = auth.uid() $$;

-- ---------------------------------------------------------------------------
-- Yachts
-- ---------------------------------------------------------------------------
create table if not exists public.yachts (
  id uuid primary key default gen_random_uuid(),
  name text not null
);

alter table public.yachts
  add column if not exists slug text,
  add column if not exists owner_id uuid references public.profiles (id) on delete set null,
  add column if not exists listing_broker_id uuid references public.brokers (id) on delete set null,
  add column if not exists description text,
  add column if not exists length_ft numeric(6, 1),
  add column if not exists capacity integer,
  add column if not exists location text,
  add column if not exists dock_lat double precision,
  add column if not exists dock_lng double precision,
  add column if not exists owner_rate integer,
  add column if not exists charter_price integer,
  add column if not exists wholesale_rate integer,
  add column if not exists gratuity_included boolean not null default false,
  add column if not exists amenities text[] not null default '{}',
  add column if not exists photos text[] not null default '{}',
  add column if not exists is_featured boolean not null default false,
  add column if not exists featured_rank integer,
  add column if not exists is_published boolean not null default true,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create unique index if not exists yachts_slug_key on public.yachts (slug);
create index if not exists yachts_featured_idx on public.yachts (is_featured, featured_rank);

-- Same validation for the admin form and Claude-assisted intake.
do $$ begin
  alter table public.yachts add constraint yachts_prices_sane check (
    (owner_rate is null or owner_rate >= 0)
    and (charter_price is null or owner_rate is null or charter_price >= owner_rate)
    and (wholesale_rate is null or owner_rate is null or wholesale_rate >= owner_rate)
    and (wholesale_rate is null or charter_price is null or wholesale_rate <= charter_price)
  );
exception when duplicate_object then null; end $$;

-- Owners edit their own listing and owner_rate; Josh's pricing, pinning and
-- broker assignment stay admin-only.
create or replace function public.guard_yacht_admin_columns()
returns trigger
language plpgsql set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.charter_price := null;
      new.wholesale_rate := null;
      new.is_featured := false;
      new.featured_rank := null;
      new.listing_broker_id := null;
    elsif (new.charter_price, new.wholesale_rate, new.is_featured, new.featured_rank,
           new.listing_broker_id, new.owner_id)
          is distinct from
          (old.charter_price, old.wholesale_rate, old.is_featured, old.featured_rank,
           old.listing_broker_id, old.owner_id) then
      raise exception 'only admins can change pricing, pinning, broker or owner on a yacht';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists yachts_admin_columns_guard on public.yachts;
create trigger yachts_admin_columns_guard
  before insert or update on public.yachts
  for each row execute function public.guard_yacht_admin_columns();

-- Public read model: never exposes owner_rate or wholesale_rate.
create or replace view public.yachts_public
with (security_invoker = false) as
  select id, slug, name, description, length_ft, capacity, location,
         dock_lat, dock_lng, charter_price, gratuity_included, amenities,
         photos, is_featured, featured_rank
  from public.yachts
  where is_published;

-- Wholesale read model: only for admin and brokers granted access.
create or replace function public.wholesale_yachts()
returns table (
  id uuid, slug text, name text, location text, length_ft numeric,
  capacity integer, wholesale_rate integer, gratuity_included boolean, photos text[]
)
language sql stable security definer set search_path = public
as $$
  select y.id, y.slug, y.name, y.location, y.length_ft, y.capacity,
         y.wholesale_rate, y.gratuity_included, y.photos
  from public.yachts y
  where y.is_published
    and y.wholesale_rate is not null
    and (
      public.is_admin()
      or exists (
        select 1 from public.brokers b
        where b.user_id = auth.uid() and b.wholesale_access and b.approved
      )
    )
  order by y.name
$$;

-- ---------------------------------------------------------------------------
-- Discount codes
-- ---------------------------------------------------------------------------
create table if not exists public.discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  kind public.discount_kind not null,
  -- percent: whole percent; flat: cents
  amount integer not null check (amount > 0),
  active boolean not null default true,
  created_by uuid not null references public.profiles (id),
  broker_id uuid references public.brokers (id) on delete cascade,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Add-ons (audio / DJ)
-- ---------------------------------------------------------------------------
create table if not exists public.add_ons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  unit_price integer not null check (unit_price >= 0),
  unit text not null default 'each' check (unit in ('each', 'hour')),
  max_quantity integer not null default 1,
  active boolean not null default true,
  sort_order integer not null default 0
);

insert into public.add_ons (slug, name, description, unit_price, unit, max_quantity, sort_order) values
  ('audio-package', 'Audio package', '2 QSC K12.2 speakers and 1 QSC KS112 subwoofer', 100000, 'each', 1, 1),
  ('extra-speaker', 'Extra speaker', 'Additional QSC K12.2 speaker (up to 6 speakers in total)', 30000, 'each', 4, 2),
  ('dj-deck', 'DJ deck', 'Pioneer XDJ-AZ', 40000, 'each', 1, 3),
  ('dj-setup-pro', 'Alternate DJ setup', '2 CDJ-3000 players and a V10 mixer', 80000, 'each', 1, 4),
  ('dj', 'DJ', 'Live DJ, starting at $100 per hour', 10000, 'hour', 12, 5)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  yacht_id uuid not null references public.yachts (id),
  customer_id uuid references public.profiles (id),
  listing_broker_id uuid references public.brokers (id),
  referring_broker_id uuid references public.brokers (id),
  charter_date date not null,
  duration_hours numeric(4, 1),
  guests integer,
  -- Snapshot of prices at booking time.
  owner_rate integer not null,
  list_price integer not null,
  charged_price integer not null,
  discount_code_id uuid references public.discount_codes (id),
  discount_amount integer not null default 0,
  tax_amount integer not null default 0,
  gratuity_amount integer not null default 0,
  add_on_total integer not null default 0,
  total integer not null,
  deposit_amount integer not null,
  deposit_paid boolean not null default false,
  balance_due integer not null,
  status public.booking_status not null default 'pending',
  listing_broker_payout integer not null default 0,
  referring_broker_payout integer not null default 0,
  booking_form jsonb not null default '{}',
  stripe_checkout_session_id text unique,
  agreement_envelope_id text,
  google_event_id text,
  created_at timestamptz not null default now(),
  check (charged_price <= list_price)
);

create index if not exists bookings_yacht_date_idx on public.bookings (yacht_id, charter_date);

create table if not exists public.booking_add_ons (
  booking_id uuid not null references public.bookings (id) on delete cascade,
  add_on_id uuid not null references public.add_ons (id),
  quantity integer not null check (quantity > 0),
  unit_price integer not null,
  primary key (booking_id, add_on_id)
);

-- Charters booked off-site, uploaded by brokers/admin to block calendar dates.
create table if not exists public.external_charters (
  id uuid primary key default gen_random_uuid(),
  yacht_id uuid not null references public.yachts (id) on delete cascade,
  broker_id uuid references public.brokers (id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  note text,
  google_event_id text,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now()
);

-- Unified availability (booked dates only; no customer details).
create or replace view public.yacht_unavailability
with (security_invoker = false) as
  select yacht_id, charter_date::timestamptz as starts_at,
         (charter_date + 1)::timestamptz as ends_at
  from public.bookings
  where status not in ('cancelled', 'refunded')
  union all
  select yacht_id, starts_at, ends_at from public.external_charters;

-- Payment links (broker-negotiated boat price, catering, drinks, balance).
create table if not exists public.payment_links (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings (id) on delete cascade,
  broker_id uuid references public.brokers (id),
  purpose text not null check (purpose in ('negotiated_charter', 'custom_order', 'balance')),
  description text not null,
  amount integer not null check (amount > 0),
  stripe_payment_link_id text,
  url text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings (id) on delete set null,
  payment_link_id uuid references public.payment_links (id) on delete set null,
  stripe_payment_intent_id text unique,
  amount integer not null,
  kind text not null check (kind in ('deposit', 'balance', 'custom_order', 'negotiated_charter')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Customers: favorites + per-boat referral codes and credits
-- ---------------------------------------------------------------------------
create table if not exists public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  yacht_id uuid not null references public.yachts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, yacht_id)
);

create table if not exists public.referral_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code)),
  referrer_id uuid not null references public.profiles (id) on delete cascade,
  yacht_id uuid not null references public.yachts (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (referrer_id, yacht_id)
);

create table if not exists public.referral_credits (
  id uuid primary key default gen_random_uuid(),
  referral_code_id uuid not null references public.referral_codes (id) on delete cascade,
  referrer_id uuid not null references public.profiles (id) on delete cascade,
  yacht_id uuid not null references public.yachts (id) on delete cascade,
  referred_user_id uuid not null unique references public.profiles (id) on delete cascade,
  amount integer not null default 0,
  redeemed_booking_id uuid references public.bookings (id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Content: experiences, places (destinations / sandbars / restaurants),
-- itineraries, FAQ, cars, catering, blog
-- ---------------------------------------------------------------------------
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null,
  title text not null,
  description text,
  min_guests integer,
  sort_order integer not null default 0
);

create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind public.place_kind not null default 'destination',
  name text not null,
  area text,
  summary text,
  description text,
  how_to_get_there text,
  has_dock boolean not null default false,
  lat double precision,
  lng double precision
);

create table if not exists public.itineraries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  region text not null check (region in ('bahamas', 'florida_keys', 'local_overnight')),
  summary text,
  body text,
  overnight_destination_id uuid references public.destinations (id),
  activities text[] not null default '{}'
);

create table if not exists public.faq_entries (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  published boolean not null default true
);

create table if not exists public.cars (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  photos text[] not null default '{}',
  price integer,
  price_unit text default 'day',
  published boolean not null default true
);

create table if not exists public.catering_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('platter', 'drinks', 'grocery')),
  name text not null,
  description text,
  tier text,
  price integer,
  photos text[] not null default '{}',
  published boolean not null default true,
  sort_order integer not null default 0
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  kind public.inquiry_kind not null,
  customer_id uuid references public.profiles (id),
  name text,
  email text,
  phone text,
  itinerary_id uuid references public.itineraries (id),
  yacht_id uuid references public.yachts (id),
  booking_id uuid references public.bookings (id),
  message text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  body text not null,
  published_at timestamptz,
  generated boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Chat
-- ---------------------------------------------------------------------------
create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles (id),
  broker_id uuid references public.brokers (id),
  -- Anonymous visitors hold this token client-side.
  visitor_token uuid not null default gen_random_uuid(),
  escalated_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions (id) on delete cascade,
  sender public.chat_sender not null,
  sender_user_id uuid references public.profiles (id),
  body text not null,
  twilio_sid text,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_session_idx on public.chat_messages (session_id, created_at);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.brokers enable row level security;
alter table public.yachts enable row level security;
alter table public.discount_codes enable row level security;
alter table public.add_ons enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_add_ons enable row level security;
alter table public.external_charters enable row level security;
alter table public.payment_links enable row level security;
alter table public.payments enable row level security;
alter table public.favorites enable row level security;
alter table public.referral_codes enable row level security;
alter table public.referral_credits enable row level security;
alter table public.experiences enable row level security;
alter table public.destinations enable row level security;
alter table public.itineraries enable row level security;
alter table public.faq_entries enable row level security;
alter table public.cars enable row level security;
alter table public.catering_items enable row level security;
alter table public.inquiries enable row level security;
alter table public.blog_posts enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;

-- Admin can do everything everywhere.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','brokers','yachts','discount_codes','add_ons','bookings','booking_add_ons',
    'external_charters','payment_links','payments','favorites','referral_codes',
    'referral_credits','experiences','destinations','itineraries','faq_entries','cars',
    'catering_items','inquiries','blog_posts','chat_sessions','chat_messages'
  ] loop
    execute format('drop policy if exists admin_all on public.%I', t);
    execute format(
      'create policy admin_all on public.%I for all using (public.is_admin()) with check (public.is_admin())', t
    );
  end loop;
end $$;

-- Public content: readable by everyone.
do $$
declare t text;
begin
  foreach t in array array['add_ons','experiences','destinations','itineraries'] loop
    execute format('drop policy if exists public_read on public.%I', t);
    execute format('create policy public_read on public.%I for select using (true)', t);
  end loop;
  foreach t in array array['faq_entries','cars','catering_items'] loop
    execute format('drop policy if exists public_read on public.%I', t);
    execute format('create policy public_read on public.%I for select using (published)', t);
  end loop;
end $$;

drop policy if exists public_read on public.blog_posts;
create policy public_read on public.blog_posts
  for select using (published_at is not null and published_at <= now());

-- Profiles
drop policy if exists self_read on public.profiles;
create policy self_read on public.profiles for select using (id = auth.uid());
drop policy if exists self_update on public.profiles;
create policy self_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- Brokers see their own terms.
drop policy if exists self_read on public.brokers;
create policy self_read on public.brokers for select using (user_id = auth.uid());

-- Yachts: the raw table holds owner_rate / wholesale_rate, so the public reads
-- through `yachts_public`. Owners get full CRUD on their own boats only.
drop policy if exists owner_select on public.yachts;
create policy owner_select on public.yachts for select using (owner_id = auth.uid());
drop policy if exists owner_insert on public.yachts;
create policy owner_insert on public.yachts for insert
  with check (owner_id = auth.uid() and public.current_user_role() = 'owner');
drop policy if exists owner_update on public.yachts;
create policy owner_update on public.yachts for update
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists owner_delete on public.yachts;
create policy owner_delete on public.yachts for delete using (owner_id = auth.uid());
drop policy if exists listing_broker_select on public.yachts;
create policy listing_broker_select on public.yachts for select
  using (listing_broker_id is not null and listing_broker_id = public.current_broker_id());

-- Discount codes: brokers manage their own.
drop policy if exists broker_own on public.discount_codes;
create policy broker_own on public.discount_codes for all
  using (broker_id = public.current_broker_id())
  with check (broker_id = public.current_broker_id() and created_by = auth.uid());

-- Bookings: customers see theirs, owners see bookings on their boats,
-- brokers see bookings they're attached to.
drop policy if exists customer_read on public.bookings;
create policy customer_read on public.bookings for select using (customer_id = auth.uid());
drop policy if exists owner_read on public.bookings;
create policy owner_read on public.bookings for select using (
  exists (select 1 from public.yachts y where y.id = yacht_id and y.owner_id = auth.uid())
);
drop policy if exists broker_read on public.bookings;
create policy broker_read on public.bookings for select using (
  public.current_broker_id() in (listing_broker_id, referring_broker_id)
);

drop policy if exists via_booking on public.booking_add_ons;
create policy via_booking on public.booking_add_ons for select using (
  exists (select 1 from public.bookings b where b.id = booking_id)
);

-- External charters: brokers upload and manage their own.
drop policy if exists broker_own on public.external_charters;
create policy broker_own on public.external_charters for all
  using (broker_id = public.current_broker_id())
  with check (broker_id = public.current_broker_id() and created_by = auth.uid());

drop policy if exists broker_own on public.payment_links;
create policy broker_own on public.payment_links for select
  using (broker_id = public.current_broker_id());

drop policy if exists via_booking on public.payments;
create policy via_booking on public.payments for select using (
  exists (select 1 from public.bookings b where b.id = booking_id)
);

-- Customers
drop policy if exists self_all on public.favorites;
create policy self_all on public.favorites for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists self_all on public.referral_codes;
create policy self_all on public.referral_codes for all
  using (referrer_id = auth.uid()) with check (referrer_id = auth.uid());

drop policy if exists self_read on public.referral_credits;
create policy self_read on public.referral_credits for select using (referrer_id = auth.uid());

-- Inquiries: anyone may submit; signed-in customers see their own.
drop policy if exists anyone_insert on public.inquiries;
create policy anyone_insert on public.inquiries for insert
  with check (customer_id is null or customer_id = auth.uid());
drop policy if exists self_read on public.inquiries;
create policy self_read on public.inquiries for select using (customer_id = auth.uid());

-- Chat: participants read; anonymous visitor access goes through server
-- routes using the service role + visitor_token.
drop policy if exists participant_read on public.chat_sessions;
create policy participant_read on public.chat_sessions for select using (
  customer_id = auth.uid() or broker_id = public.current_broker_id()
);
drop policy if exists participant_read on public.chat_messages;
create policy participant_read on public.chat_messages for select using (
  exists (
    select 1 from public.chat_sessions s
    where s.id = session_id
      and (s.customer_id = auth.uid() or s.broker_id = public.current_broker_id())
  )
);
drop policy if exists participant_insert on public.chat_messages;
create policy participant_insert on public.chat_messages for insert with check (
  sender_user_id = auth.uid()
  and exists (
    select 1 from public.chat_sessions s
    where s.id = session_id
      and (
        (s.customer_id = auth.uid() and sender = 'customer')
        or (s.broker_id = public.current_broker_id() and sender = 'broker')
      )
  )
);

grant select on public.yachts_public to anon, authenticated;
grant select on public.yacht_unavailability to anon, authenticated;
grant execute on function public.wholesale_yachts() to authenticated;
