import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";

/**
 * Statut client coaching Prime Lab.
 * Par défaut : false pour tous les utilisateurs (accès gratuit / freemium).
 * Les coachs et admins gardent l'accès à l'espace coach.
 */
export function useCoachingClient() {
  const { user } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const isCoachingClient = profile?.is_coaching_client === true;
  const [isStaff, setIsStaff] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsStaff(false);
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const [{ data: coach }, { data: admin }] = await Promise.all([
        supabase.rpc("has_role", { _user_id: user.id, _role: "coach" }),
        supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
      ]);
      if (!cancelled) {
        setIsStaff(coach === true || admin === true);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return {
    isCoachingClient,
    isStaff,
    hasCoachAccess: isCoachingClient,
    loading: loading || profileLoading,
  };
}
