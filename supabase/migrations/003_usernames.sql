alter table public.users add column if not exists username text;

do $$
declare
  account record;
  base_name text;
  candidate text;
  suffix integer;
begin
  for account in select id, email from public.users where username is null order by id loop
    base_name := regexp_replace(lower(split_part(account.email, '@', 1)), '[^a-z0-9._-]', '-', 'g');
    base_name := regexp_replace(base_name, '^[^a-z0-9]+', '');
    if base_name = '' then base_name := 'user'; end if;
    base_name := left(base_name, 30);
    candidate := base_name;
    suffix := 2;
    while exists (select 1 from public.users where lower(username) = candidate and id <> account.id) loop
      candidate := left(base_name, 30 - length(suffix::text)) || suffix::text;
      suffix := suffix + 1;
    end loop;
    update public.users set username = candidate where id = account.id;
  end loop;
end $$;

alter table public.users alter column username set not null;
create unique index if not exists users_username_lower_idx on public.users (lower(username));
