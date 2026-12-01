update public.users set city = 'Bengaluru' where city is distinct from 'Bengaluru';
update public.properties set city = 'Bengaluru' where city is distinct from 'Bengaluru';
update public.properties
set broker_rera_authority = 'Karnataka RERA'
where broker_rera_authority is distinct from 'Karnataka RERA';

update public.broker_profiles
set verification_docs = jsonb_set(
  coalesce(verification_docs, '{}'::jsonb),
  '{reraAuthority}',
  '"Karnataka RERA"'::jsonb,
  true
)
where verification_docs is not null;
