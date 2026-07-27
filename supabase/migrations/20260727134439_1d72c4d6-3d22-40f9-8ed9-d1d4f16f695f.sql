CREATE TABLE public.diet_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  check_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT diet_checks_status_check CHECK (status IN ('held','broken','joker')),
  CONSTRAINT diet_checks_unique_day UNIQUE (user_id, check_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.diet_checks TO authenticated;
GRANT ALL ON public.diet_checks TO service_role;
ALTER TABLE public.diet_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own diet checks" ON public.diet_checks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Coaches can view all diet checks" ON public.diet_checks FOR SELECT TO authenticated USING (has_role(auth.uid(), 'coach'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

CREATE TABLE public.weekly_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  week_start date NOT NULL,
  content text NOT NULL,
  days_held integer NOT NULL DEFAULT 0,
  jokers_used integer NOT NULL DEFAULT 0,
  avg_score integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT weekly_reports_unique UNIQUE (user_id, week_start)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.weekly_reports TO authenticated;
GRANT ALL ON public.weekly_reports TO service_role;
ALTER TABLE public.weekly_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own weekly reports" ON public.weekly_reports FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS pattern_detected boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS pattern_weekday smallint,
  ADD COLUMN IF NOT EXISTS is_coaching_client boolean NOT NULL DEFAULT false;