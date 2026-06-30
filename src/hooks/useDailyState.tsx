import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";
import { supabase } from "@/integrations/supabase/client";
import { getCyclePhase, type CyclePhaseKey } from "@/lib/cycle";

export type DailyMode = "critical" | "optimal" | "standard";

export type DailyState = {
  mode: DailyMode;
  reasons: string[];
  cyclePhase: CyclePhaseKey | null;
  cycleDay: number | null;
  lastCheck:
    | { energy: number | null; sleep_hours: number | null; mood: number | null; check_date: string }
    | null;
  nutritionBoost: {
    slot: "matin" | "midi" | "soir";
    extraKcal: number;
    extraCarbs: number;
    label: string;
  } | null;
  loading: boolean;
};

export function useDailyState(): DailyState {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [lastCheck, setLastCheck] = useState<DailyState["lastCheck"]>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("daily_checks")
        .select("energy, mood, sleep_hours, check_date")
        .eq("user_id", user.id)
        .order("check_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      setLastCheck((data as any) ?? null);
      setLoading(false);
    })();
  }, [user]);

  const cycle =
    profile?.sex === "Femme"
      ? getCyclePhase(profile.cycle_last_period_date, profile.cycle_length)
      : null;

  const reasons: string[] = [];
  let mode: DailyMode = "standard";

  if (cycle?.phase === "menstrual") {
    mode = "critical";
    reasons.push("Phase menstruelle");
  }
  if (lastCheck?.energy != null && lastCheck.energy <= 2) {
    mode = "critical";
    reasons.push("Énergie basse");
  }
  if (mode !== "critical" && lastCheck?.energy != null && lastCheck.energy >= 4) {
    mode = "optimal";
    reasons.push("Énergie élevée");
  }

  // Interconnexion temps réel : si Ajustement Terrain "+50g glucides midi",
  // l'onglet Nutrition reçoit automatiquement le bonus sur l'assiette de midi.
  let nutritionBoost: DailyState["nutritionBoost"] = null;
  if (mode === "critical" && cycle?.phase !== "menstrual") {
    nutritionBoost = {
      slot: "midi",
      extraKcal: 200,
      extraCarbs: 50,
      label: "+50g inclus pour ta récupération",
    };
  }

  return {
    mode,
    reasons,
    cyclePhase: cycle?.phase ?? null,
    cycleDay: cycle?.day ?? null,
    lastCheck,
    nutritionBoost,
    loading,
  };
}