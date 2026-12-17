-- Tequila Vault: investor accounts, holdings, payments, documents, program settings.
-- Run once in the Supabase SQL editor (or with `supabase db push`).

-- ---------- Profiles ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  full_name   text,
  phone       text,
  role        text not null default 'investor' check (role in ('investor','admin')),
  status      text not null default 'pending'  check (status in ('pending','approved','revoked')),
  admin_note  text,
  created_at  timestamptz not null default now(),
  status_changed_at timestamptz
);

-- Helpers used by RLS policies. SECURITY DEFINER so they can read profiles
-- without recursing through profiles' own policies.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and status = 'approved')
$$;

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'approved')
$$;

-- New sign-ups get a pending investor profile.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: admin updates" on public.profiles;
create policy "profiles: admin updates" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());
-- No insert/delete policies: rows come from the trigger, deletes cascade from auth.users.

-- ---------- Holdings (barrels / lots an investor owns) ----------
create table if not exists public.holdings (
  id             uuid primary key default gen_random_uuid(),
  investor_id    uuid not null references public.profiles(id) on delete cascade,
  lot_label      text not null,               -- e.g. "Lot 07"
  barrel_numbers text,                        -- e.g. "121–140"
  barrels        integer not null check (barrels > 0),
  liters_per_barrel numeric not null default 200,
  fill_date      date,
  amount_paid    numeric(12,2),
  notes          text,
  created_at     timestamptz not null default now()
);
create index if not exists holdings_investor_idx on public.holdings(investor_id);

-- ---------- Payments (recorded by admin; wire/ACH happen offline) ----------
create table if not exists public.payments (
  id           uuid primary key default gen_random_uuid(),
  investor_id  uuid not null references public.profiles(id) on delete cascade,
  amount       numeric(12,2) not null check (amount > 0),
  method       text not null default 'wire' check (method in ('wire','ach','other')),
  received_on  date not null default current_date,
  reference    text,
  notes        text,
  created_at   timestamptz not null default now()
);
create index if not exists payments_investor_idx on public.payments(investor_id);

-- ---------- Documents (receipts, bills of sale, quarterly reports) ----------
create table if not exists public.documents (
  id           uuid primary key default gen_random_uuid(),
  investor_id  uuid not null references public.profiles(id) on delete cascade,
  kind         text not null default 'receipt' check (kind in ('receipt','bill_of_sale','report','other')),
  title        text not null,
  storage_path text not null,                 -- path inside the "documents" bucket: <investor_id>/<file>
  payment_id   uuid references public.payments(id) on delete set null,
  created_at   timestamptz not null default now()
);
create index if not exists documents_investor_idx on public.documents(investor_id);

do $$
declare t text;
begin
  foreach t in array array['holdings','payments','documents'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s: investor reads own" on public.%I', t, t);
    execute format('create policy "%s: investor reads own" on public.%I for select using ((investor_id = auth.uid() and public.is_approved()) or public.is_admin())', t, t);
    execute format('drop policy if exists "%s: admin writes" on public.%I', t, t);
    execute format('create policy "%s: admin writes" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t, t);
  end loop;
end $$;

-- ---------- Program settings (drives the public calculator) ----------
create table if not exists public.settings (
  id                int primary key default 1 check (id = 1),
  price_per_liter   numeric not null default 20,
  liters_per_barrel numeric not null default 200,
  barrels_per_lot   int     not null default 20,
  hold_months       int     not null default 48,
  exit_low          numeric not null default 40,
  exit_high         numeric not null default 45,
  evaporation_pct   numeric not null default 5,
  lots_available    int     not null default 30,
  updated_at        timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

alter table public.settings enable row level security;
drop policy if exists "settings: public read" on public.settings;
create policy "settings: public read" on public.settings for select using (true);
drop policy if exists "settings: admin update" on public.settings;
create policy "settings: admin update" on public.settings
  for update using (public.is_admin()) with check (public.is_admin());

-- ---------- Storage: private bucket for investor documents ----------
insert into storage.buckets (id, name, public) values ('documents','documents', false)
  on conflict (id) do nothing;

drop policy if exists "documents: investor reads own folder" on storage.objects;
create policy "documents: investor reads own folder" on storage.objects
  for select using (
    bucket_id = 'documents' and (
      public.is_admin() or
      ((storage.foldername(name))[1] = auth.uid()::text and public.is_approved())
    )
  );
drop policy if exists "documents: admin writes" on storage.objects;
create policy "documents: admin writes" on storage.objects
  for all using (bucket_id = 'documents' and public.is_admin())
  with check (bucket_id = 'documents' and public.is_admin());

-- ---------- First admin ----------
-- After the owner signs up on the site, run (with their email):
--   update public.profiles set role = 'admin', status = 'approved', status_changed_at = now()
--   where email = 'owner@example.com';

-- ---------- API role grants (new Supabase projects no longer grant these by default) ----------
grant usage on schema public to anon, authenticated;
grant select on public.settings to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
