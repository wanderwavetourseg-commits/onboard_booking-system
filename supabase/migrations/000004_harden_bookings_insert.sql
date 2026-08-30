-- ============================================================================
-- Harden bookings INSERT permissions.
-- ----------------------------------------------------------------------------
-- The previous `with check (true)` public insert policy let any anonymous
-- client POST arbitrary rows straight into `bookings` via PostgREST, bypassing
-- the server-side `create-booking` function (price recompute, capacity, etc.).
-- Because `stripe-checkout` charges `bookings.total_amount` directly, a
-- malicious row (e.g. amount = 0.01) could be paid for pennies in a real
-- Checkout session.
--
-- Booking creation is ALWAYS done by the `create-booking` Edge Function, which
-- runs as `service_role` and bypasses RLS. So no public insert is needed: drop
-- the permissive policy so only the function can create bookings.
-- ============================================================================

drop policy if exists "enable insert for public bookings" on public.bookings;

-- Defense in depth: even if a future public insert is re-enabled, it must never
-- allow a non-pending status nor an arbitrary amount. (service_role bypasses RLS,
-- so this only constrains anon/authenticated IF such a policy exists later.)
revoke insert on table public.bookings from anon, authenticated;
grant insert on table public.bookings to service_role;