REVOKE ALL ON public.sos_categories, public.sos_items, public.entitlements, public.sos_sessions FROM anon, authenticated;
GRANT SELECT ON public.sos_categories, public.sos_items, public.entitlements TO authenticated;
GRANT SELECT, INSERT ON public.sos_sessions TO authenticated;
GRANT ALL ON public.sos_categories, public.sos_items, public.entitlements, public.sos_sessions TO service_role;