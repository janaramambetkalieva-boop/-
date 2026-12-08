-- Bookings table for Mehmet Katlanc Barbershop.
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.bookings (
  id                bigint generated always as identity primary key,
  reference         text        not null,
  service_id        text,
  service_title     text        not null,
  name              text        not null,
  phone             text        not null,
  email             text,
  booking_date      text        not null,  -- YYYY-MM-DD as chosen in the form
  booking_time      text        not null,  -- HH:MM
  notes             text,
  lang              text        not null default 'ru',
  -- confirmed        = booked without online payment (pay at the studio)
  -- pending_payment  = sent to Stripe Checkout, not paid yet
  -- paid             = Stripe confirmed the payment
  status            text        not null default 'confirmed'
                    check (status in ('confirmed', 'pending_payment', 'paid')),
  amount_try        numeric(10, 2),
  stripe_session_id text unique,
  paid_at           timestamptz,
  created_at        timestamptz not null default now()
);

create index if not exists bookings_date_idx on public.bookings (booking_date, booking_time);
create index if not exists bookings_reference_idx on public.bookings (reference);

-- Row Level Security on, with no policies: the public (anon) key cannot read or
-- write bookings. Only the server, using the service_role key, can.
alter table public.bookings enable row level security;
