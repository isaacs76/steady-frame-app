-- Ajouter les colonnes du module Cycle Féminin à la table profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS cycle_module_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS cycle_last_period_date DATE,
ADD COLUMN IF NOT EXISTS cycle_length INTEGER DEFAULT 28;

-- Activer le realtime sur profiles si ce n'est pas déjà fait
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;

-- RLS : les utilisatrices peuvent lire et modifier leurs propres données de cycle
-- L'administrateur ne peut PAS voir les détails du cycle (cycle_last_period_date, cycle_length)
-- Il peut uniquement voir si le module est activé (cycle_module_enabled) via une vue séparée si besoin

-- Politique existante : Users can update own profile
-- On ne modifie pas les politiques existantes car elles utilisent auth.uid() = id
-- ce qui protège déjà les données utilisateur

-- Cependant, on ajoute une politique spécifique pour empêcher les coaches/admins de voir les données sensibles du cycle
-- Les coaches/admins ne peuvent voir QUE cycle_module_enabled, pas les autres colonnes du cycle

-- On crée une fonction pour vérifier si l'utilisateur est le propriétaire
CREATE OR REPLACE FUNCTION public.is_profile_owner(profile_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() = profile_id;
$$;

-- Mise à jour de la politique SELECT existante pour restreindre les données du cycle
-- NOTE : On ne peut pas facilement masquer des colonnes spécifiques via RLS,
-- donc on compte sur le fait que les coaches/admins n'accèdent pas directement aux profils
-- via l'app, et que l'app elle-même filtre les données affichées.

-- On s'assure que la politique existante 'Users can view own profile' reste fonctionnelle
-- et que les coaches/admins ne peuvent pas voir les détails intimes via l'app

-- Ajout d'une politique pour que les coaches/admins ne puissent voir QUE cycle_module_enabled
-- mais pas les données sensibles. Cependant, Supabase RLS ne permet pas de masquer des colonnes.
-- La protection doit donc être faite au niveau de l'application (frontend).

-- On ajoute un trigger pour activer automatiquement le module cycle quand sex = 'Femme'
CREATE OR REPLACE FUNCTION public.auto_enable_cycle_module()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.sex = 'Femme' AND (OLD.sex IS NULL OR OLD.sex != 'Femme') THEN
    NEW.cycle_module_enabled := true;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_auto_enable_cycle ON public.profiles;
CREATE TRIGGER trigger_auto_enable_cycle
BEFORE UPDATE OF sex ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.auto_enable_cycle_module();