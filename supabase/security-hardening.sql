-- ===========================================================================
--  Security hardening, November 2026
--  Optional, non-breaking tightening found during a security review.
--  Run once in the Supabase SQL editor. It changes no data and no RLS policy;
--  it only removes the anonymous role's ability to call internal functions
--  over the REST RPC endpoint.
--
--  WHY THIS IS SAFE
--  - `authenticated` keeps EXECUTE on every function below. It must: the RLS
--    policies call is_admin()/is_portal_member()/current_*() as the signed-in
--    user, and the portal UI calls portal_record_transaction,
--    portal_transfer_shares and portal_recompute_dividend over RPC. Revoking
--    from `authenticated` would break reads and the portal.
--  - `anon` never needs any of these: the anonymous RLS policies only test
--    `published`/`visible`, and the portal_* functions begin with
--    require_portal_admin(), which an anonymous caller can never satisfy.
--    Removing anon's RPC reach is pure defence in depth.
--
--  NOT CHANGED, ON PURPOSE
--  - The five v_* views are SECURITY DEFINER by design: they let a signed-in
--    member read the member directory (names only) without opening the
--    shareholders table itself. Switching them to security_invoker would make
--    the directory show a member only their own row, so they are left as they
--    are. Each view carries its own is_portal_member()/is_portal_admin() guard.
--  - To silence the linter's function warning entirely you would move the pure
--    helpers (is_admin, is_portal_member, current_*, ownership_base, etc.) into
--    a schema PostgREST does not expose. That is a larger change with real
--    breakage risk on a live database, and the helpers leak nothing (each
--    returns only the caller's own status), so it is left for a maintenance
--    window rather than done here.
-- ===========================================================================

revoke execute on function
  public.is_admin(),
  public.is_portal_admin(),
  public.is_portal_member(),
  public.is_shareholder(),
  public.current_account_id(),
  public.current_shareholder_id(),
  public.require_portal_admin(),
  public.ownership_base(),
  public.allotted_shares(),
  public.company_total_shares(),
  public.portal_record_transaction(uuid, uuid, text, bigint, numeric, date, text, text, text),
  public.portal_transfer_shares(uuid, uuid, uuid, bigint, numeric, date, text),
  public.portal_settle_transaction(uuid),
  public.portal_cancel_transaction(uuid),
  public.portal_recompute_dividend(uuid)
from anon;
