-- ============================================================================
-- Lockdown: revoke default PUBLIC EXECUTE from helper functions.
-- Postgres grants EXECUTE to PUBLIC by default on CREATE FUNCTION, which
-- standard grantees (anon/authenticated) inherit. Edge Functions run as
-- service_role, which we grant explicitly.
-- ============================================================================

-- Capacity reservation must be Edge-Function-only.
revoke all on function public.reserve_package_capacity(uuid, integer) from public;
grant execute on function public.reserve_package_capacity(uuid, integer) to service_role;

-- Does an email match the admin address? Not something anon needs (avoid leaking).
revoke all on function public.is_authorized_admin_email(text) from public;
grant execute on function public.is_authorized_admin_email(text) to service_role;

-- Trigger helper: no direct calls needed by any role.
revoke all on function public.touch_updated_at() from public;