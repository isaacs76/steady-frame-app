
-- Premium flag
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_premium boolean NOT NULL DEFAULT false;

-- Daily actions completed (persist Dashboard checks)
ALTER TABLE public.daily_checks ADD COLUMN IF NOT EXISTS completed_actions jsonb NOT NULL DEFAULT '[]'::jsonb;
-- Stash the swipe-check extra signals (pain, focus, hunger) without exploding the schema
ALTER TABLE public.daily_checks ADD COLUMN IF NOT EXISTS extra jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Coach nudges: voice + quick text + expiry
ALTER TABLE public.coach_notes ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'text';
ALTER TABLE public.coach_notes ADD COLUMN IF NOT EXISTS audio_url text;
ALTER TABLE public.coach_notes ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE public.coach_notes ADD COLUMN IF NOT EXISTS read_at timestamptz;

-- Allow the member (client) to read their own nudges
DO $$ BEGIN
  CREATE POLICY "Members can read their coach notes"
    ON public.coach_notes FOR SELECT TO authenticated
    USING (auth.uid() = member_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Allow the member to mark notes as read
DO $$ BEGIN
  CREATE POLICY "Members can mark their coach notes as read"
    ON public.coach_notes FOR UPDATE TO authenticated
    USING (auth.uid() = member_id)
    WITH CHECK (auth.uid() = member_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Smart Plates (Assiette Virtuelle)
CREATE TABLE IF NOT EXISTS public.meal_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id uuid,
  name text NOT NULL,
  slot text NOT NULL CHECK (slot IN ('matin','midi','soir')),
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  kcal int NOT NULL DEFAULT 0,
  protein int NOT NULL DEFAULT 0,
  carbs int NOT NULL DEFAULT 0,
  fat int NOT NULL DEFAULT 0,
  is_premium boolean NOT NULL DEFAULT false,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.meal_templates TO authenticated;
GRANT ALL ON public.meal_templates TO service_role;

ALTER TABLE public.meal_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Templates readable by authenticated"
  ON public.meal_templates FOR SELECT TO authenticated USING (true);

CREATE POLICY "Coaches and admins manage templates"
  ON public.meal_templates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'coach') OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'coach') OR public.has_role(auth.uid(), 'admin'));

-- Seed quelques assiettes de base (non premium = découverte, premium = full catalog)
INSERT INTO public.meal_templates (name, slot, items, kcal, protein, carbs, fat, is_premium, description) VALUES
('Petit-déj Costaud', 'matin', '[{"food":"Œufs","qty":150},{"food":"Avoine","qty":60},{"food":"Banane","qty":100}]', 520, 32, 60, 18, false, 'Œufs + flocons + banane. Démarre fort.'),
('Petit-déj Léger', 'matin', '[{"food":"Skyr","qty":200},{"food":"Fruits rouges","qty":100},{"food":"Amandes","qty":20}]', 320, 28, 22, 14, false, 'Skyr + fruits rouges + amandes.'),
('Petit-déj Boost Premium', 'matin', '[{"food":"Œufs","qty":150},{"food":"Pain complet","qty":80},{"food":"Avocat","qty":80}]', 580, 30, 48, 28, true, 'Œufs, pain complet, avocat.'),
('Assiette Performance', 'midi', '[{"food":"Poulet","qty":180},{"food":"Riz basmati","qty":100},{"food":"Légumes verts","qty":200}]', 640, 52, 78, 12, false, 'Poulet + riz + légumes verts.'),
('Bowl Récup', 'midi', '[{"food":"Saumon","qty":150},{"food":"Patate douce","qty":200},{"food":"Brocoli","qty":150}]', 620, 38, 60, 22, false, 'Saumon + patate douce + brocoli.'),
('Plate Anti-inflammatoire Premium', 'midi', '[{"food":"Sardines","qty":120},{"food":"Quinoa","qty":80},{"food":"Épinards","qty":150}]', 540, 38, 50, 22, true, 'Oméga-3, fibres, magnésium.'),
('Repas Léger', 'soir', '[{"food":"Cabillaud","qty":180},{"food":"Courgettes","qty":250},{"food":"Huile olive","qty":10}]', 380, 38, 14, 18, false, 'Poisson blanc + légumes. Digestion facile.'),
('Repas Récup Sommeil', 'soir', '[{"food":"Dinde","qty":150},{"food":"Patate douce","qty":150},{"food":"Épinards","qty":150}]', 480, 38, 42, 14, false, 'Tryptophane + glucides lents pour le sommeil.'),
('Soir Détox Premium', 'soir', '[{"food":"Tofu","qty":150},{"food":"Lentilles","qty":80},{"food":"Légumes vapeur","qty":200}]', 460, 32, 52, 12, true, 'Plant-based, fibres, micronutriments.')
ON CONFLICT DO NOTHING;
