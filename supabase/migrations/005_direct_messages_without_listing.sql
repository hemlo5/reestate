-- Allow a customer to contact a broker from their profile even when the broker
-- has not published a listing yet.
alter table public.messages alter column property_id drop not null;
