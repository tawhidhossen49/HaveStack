-- ===========================================================================
--  Join our team
--  Run once in the Supabase SQL editor, after auth-schema.sql.
--
--  One new table, job_applications, filled by the form on join.html. The
--  public may only add a row; only admins can read, update or delete one.
--  Also adds the picture slot for the homepage Join our team photo, so it
--  can be replaced from Admin, Images.
--
--  The rest of the Join settings (where the button goes, the words on the
--  homepage block and on join.html, the roles) are rows in site_settings,
--  which the admin panel creates the first time they are saved.
-- ===========================================================================

create table if not exists public.job_applications (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  full_name   text not null,
  email       text not null,
  phone       text,
  role        text not null,
  links       text,
  message     text not null,
  trap        text,
  status      text not null default 'new',
  constraint ja_name_len    check (char_length(full_name) between 2 and 120),
  constraint ja_email_fmt   check (email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$' and char_length(email) <= 200),
  constraint ja_phone_len   check (phone is null or char_length(phone) <= 40),
  constraint ja_role_len    check (char_length(role) between 2 and 120),
  constraint ja_links_len   check (links is null or char_length(links) <= 1000),
  constraint ja_message_len check (char_length(message) between 20 and 4000),
  constraint ja_trap_empty  check (trap is null or trap = ''),
  constraint ja_status_ok   check (status in ('new', 'reviewed', 'contacted', 'closed'))
);
create index if not exists job_applications_by_date on public.job_applications (created_at desc);

alter table public.job_applications enable row level security;

-- Column grants alongside RLS: two locks rather than one. A visitor can set
-- only the fields the form sends, never the id, the date or the status.
revoke all on public.job_applications from anon, authenticated;
grant insert (full_name, email, phone, role, links, message, trap) on public.job_applications to anon, authenticated;
grant select, update, delete on public.job_applications to authenticated;

drop policy if exists "anyone may apply" on public.job_applications;
create policy "anyone may apply" on public.job_applications
  for insert to anon, authenticated
  with check (status = 'new' and (trap is null or trap = ''));

drop policy if exists "admins read applications" on public.job_applications;
create policy "admins read applications" on public.job_applications
  for select to authenticated using (public.is_admin());

drop policy if exists "admins change applications" on public.job_applications;
create policy "admins change applications" on public.job_applications
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins delete applications" on public.job_applications;
create policy "admins delete applications" on public.job_applications
  for delete to authenticated using (public.is_admin());

-- The homepage photo, replaceable from Admin, Images.
insert into public.site_images (slot, label, hint, fallback, sort)
values ('join_photo', 'Join our team photo',
        'Landscape, about 16 by 9, at least 1200 across. Shown beside Join our team on the homepage.',
        'assets/join-team.jpg', 95)
on conflict (slot) do nothing;
