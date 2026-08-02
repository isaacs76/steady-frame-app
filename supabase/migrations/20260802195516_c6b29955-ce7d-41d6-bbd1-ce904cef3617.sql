CREATE TABLE public.coaching_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users ON DELETE SET NULL,
  first_name text NOT NULL,
  email text NOT NULL,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.coaching_requests TO anon, authenticated;
GRANT SELECT ON public.coaching_requests TO authenticated;
GRANT ALL ON public.coaching_requests TO service_role;

ALTER TABLE public.coaching_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a coaching request"
ON public.coaching_requests FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Staff can view coaching requests"
ON public.coaching_requests FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'coach'));