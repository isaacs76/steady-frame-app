CREATE TABLE public.sos_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  subtitle text,
  icon text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true
);
GRANT SELECT ON public.sos_categories TO authenticated;
GRANT ALL ON public.sos_categories TO service_role;
ALTER TABLE public.sos_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Connected users read SOS categories" ON public.sos_categories FOR SELECT TO authenticated USING (true);

CREATE TABLE public.entitlements (
  user_id uuid NOT NULL,
  entitlement text NOT NULL,
  source text,
  expires_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, entitlement)
);
GRANT SELECT ON public.entitlements TO authenticated;
GRANT ALL ON public.entitlements TO service_role;
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own entitlements" ON public.entitlements FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

CREATE FUNCTION public.has_sos_pro() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.entitlements
    WHERE user_id = (SELECT auth.uid())
      AND entitlement = 'sos_pro'
      AND (expires_at IS NULL OR expires_at > now())
  );
$$;
REVOKE ALL ON FUNCTION public.has_sos_pro() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_sos_pro() TO authenticated, service_role;

CREATE TABLE public.sos_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.sos_categories(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('audio', 'reframe', 'exercise', 'protocol')),
  title text NOT NULL,
  body text,
  audio_path text,
  duration_sec integer,
  is_free boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.sos_items TO authenticated;
GRANT ALL ON public.sos_items TO service_role;
ALTER TABLE public.sos_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Free or pro SOS items" ON public.sos_items FOR SELECT TO authenticated USING (is_free OR (SELECT public.has_sos_pro()));
CREATE INDEX sos_items_category_idx ON public.sos_items(category_id);

CREATE TABLE public.sos_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  category_id uuid REFERENCES public.sos_categories(id),
  item_id uuid REFERENCES public.sos_items(id),
  outcome text,
  paywall_shown boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.sos_sessions TO authenticated;
GRANT ALL ON public.sos_sessions TO service_role;
ALTER TABLE public.sos_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own SOS sessions" ON public.sos_sessions FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Users create own SOS sessions" ON public.sos_sessions FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE INDEX sos_sessions_user_created_idx ON public.sos_sessions(user_id, created_at DESC);

CREATE POLICY "Authorized catalogue audio reads" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'sos-audio' AND EXISTS (
  SELECT 1 FROM public.sos_items item WHERE item.audio_path = storage.objects.name
));