-- Tequila Vault: general contact form on the home page.
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 200),
  email      text not null check (char_length(email) between 3 and 320),
  phone      text check (char_length(phone) <= 50),
  message    text not null check (char_length(message) between 1 and 5000),
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
drop policy if exists "contact: anyone can send" on public.contact_messages;
create policy "contact: anyone can send" on public.contact_messages
  for insert to anon, authenticated with check (handled = false);
drop policy if exists "contact: admin reads" on public.contact_messages;
create policy "contact: admin reads" on public.contact_messages for select using (public.is_admin());
drop policy if exists "contact: admin updates" on public.contact_messages;
create policy "contact: admin updates" on public.contact_messages for update using (public.is_admin());
drop policy if exists "contact: admin deletes" on public.contact_messages;
create policy "contact: admin deletes" on public.contact_messages for delete using (public.is_admin());
grant insert on public.contact_messages to anon;
grant select, insert, update, delete on public.contact_messages to authenticated;
