create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  user_id text not null unique references public.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  signup_type text not null check (signup_type in ('seeker', 'broker', 'owner')),
  created_at timestamptz not null default now()
);

alter table public.waitlist_signups
  drop constraint if exists waitlist_signups_signup_type_check;
alter table public.waitlist_signups
  add constraint waitlist_signups_signup_type_check
  check (signup_type in ('seeker', 'broker', 'owner'));

create index if not exists waitlist_signups_created_at_idx
  on public.waitlist_signups (created_at asc);

alter table public.waitlist_signups enable row level security;
