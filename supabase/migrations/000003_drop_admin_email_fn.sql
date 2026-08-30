-- ============================================================================
-- Remove the SQL admin-email helper: it was informational only. The real
-- check lives in the Edge Functions (_shared/auth.ts isAdminEmail), so the
-- SQL function only widened the public surface (anon could probe the admin
-- address). Drop it and re-affirm the capacity-function lockdown.
-- ============================================================================
drop function if exists public.is_authorized_admin_email(text);

-- Idempotent re-affirmation after any future function re-creation:
revoke all on function public.reserve_package_capacity(uuid, integer) from public, anon, authenticated;
grant execute on function public.reserve_package_capacity(uuid, integer) to service_role;