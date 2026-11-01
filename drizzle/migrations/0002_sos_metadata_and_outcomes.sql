CREATE FUNCTION public.list_sos_metadata()
RETURNS TABLE (id uuid, category_id uuid, type text, title text, duration_sec integer, is_free boolean, sort_order integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT i.id, i.category_id, i.type, i.title, i.duration_sec, i.is_free, i.sort_order FROM public.sos_items i WHERE (SELECT auth.uid()) IS NOT NULL; $$;
REVOKE ALL ON FUNCTION public.list_sos_metadata() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_sos_metadata() TO authenticated, service_role;
CREATE VIEW public.sos_items_public WITH (security_invoker = true) AS SELECT * FROM public.list_sos_metadata();
REVOKE ALL ON public.sos_items_public FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.sos_items_public TO authenticated, service_role;
GRANT UPDATE ON public.sos_sessions TO authenticated;
CREATE POLICY "Users update own SOS sessions" ON public.sos_sessions FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE FUNCTION public.validate_sos_session_update() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.created_at IS DISTINCT FROM OLD.created_at OR NEW.category_id IS DISTINCT FROM OLD.category_id OR NEW.item_id IS DISTINCT FROM OLD.item_id THEN
  RAISE EXCEPTION 'Session identity cannot be changed';
 END IF;
 IF NEW.outcome IS DISTINCT FROM OLD.outcome AND NEW.outcome IS NOT NULL AND NEW.outcome NOT IN ('tenu','craque') THEN RAISE EXCEPTION 'Invalid SOS outcome'; END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER validate_sos_session_update BEFORE UPDATE ON public.sos_sessions FOR EACH ROW EXECUTE FUNCTION public.validate_sos_session_update();
CREATE FUNCTION public.sos_outcome_to_contract() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NEW.outcome IN ('tenu','craque') AND (TG_OP = 'INSERT' OR NEW.outcome IS DISTINCT FROM OLD.outcome) THEN
  INSERT INTO public.diet_checks (user_id, check_date, status)
  VALUES (NEW.user_id, CURRENT_DATE, CASE WHEN NEW.outcome = 'tenu' THEN 'held' ELSE 'broken' END)
  ON CONFLICT (user_id, check_date) DO NOTHING;
 END IF;
 RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.sos_outcome_to_contract() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER sos_outcome_to_contract AFTER INSERT OR UPDATE OF outcome ON public.sos_sessions FOR EACH ROW EXECUTE FUNCTION public.sos_outcome_to_contract();