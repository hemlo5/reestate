alter table public.requirements
  add column if not exists kind text not null default 'seeking',
  add column if not exists seller_details jsonb,
  add column if not exists seller_commission_type text,
  add column if not exists seller_commission_amount numeric;

alter table public.messages
  add column if not exists requirement_id text references public.requirements(id) on delete cascade;

create index if not exists requirements_kind_status_idx on public.requirements (kind, status, created_at desc);
create index if not exists messages_requirement_idx on public.messages (requirement_id, created_at asc);
