import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useProfile } from "./useProfile";
import { getCyclePhase } from "@/lib/cycle";
import {
  computeContract,
  todayISO,
  type ContractState,
  type DietCheck,
  type DietStatus,
} from "@/lib/dietContract";

const EMPTY: ContractState = {
  streak: 0,
  jokersUsed: 0,
  jokersTotal: 2,
  jokersRemaining: 2,
  todayStatus: null,
  heldThisWeek: 0,
  answeredLast7: 0,
  score: null,
  pattern: null,
};

/**
 * Cœur du système anti-abandon : série, jokers, statut du jour et détection
 * de pattern de craquage. 100% règles locales, aucun appel IA.
 */
export function useDietContract() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [checks, setChecks] = useState<DietCheck[]>([]);
  const [loading, setLoading] = useState(true);

  const cycle =
    profile?.sex === "Femme"
      ? getCyclePhase(profile.cycle_last_period_date, profile.cycle_length)
      : null;
  // Phases plus difficiles : un joker supplémentaire et un ton plus tolérant.
  const cycleSensitive = cycle?.phase === "menstrual" || cycle?.phase === "luteal";

  const load = useCallback(async () => {
    if (!user) {
      setChecks([]);
      setLoading(false);
      return;
    }
    const since = new Date();
    since.setDate(since.getDate() - 120);
    const { data } = await supabase
      .from("diet_checks")
      .select("check_date, status")
      .eq("user_id", user.id)
      .gte("check_date", since.toISOString().split("T")[0])
      .order("check_date", { ascending: false });
    setChecks((data as DietCheck[]) ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const state = user
    ? computeContract(checks, { bonusJoker: cycleSensitive })
    : EMPTY;

  const submit = useCallback(
    async (status: DietStatus) => {
      if (!user) return null;
      const check_date = todayISO();
      const { error } = await supabase
        .from("diet_checks")
        .upsert({ user_id: user.id, check_date, status }, { onConflict: "user_id,check_date" });
      if (error) throw error;

      const next = [
        { check_date, status },
        ...checks.filter((c) => c.check_date !== check_date),
      ];
      setChecks(next);
      const computed = computeContract(next, { bonusJoker: cycleSensitive });

      // Flag de pattern persisté (sans IA) pour piloter la carte coaching.
      const detected = !!computed.pattern;
      if (detected !== !!profile?.pattern_detected) {
        await supabase
          .from("profiles")
          .update({
            pattern_detected: detected,
            pattern_weekday: computed.pattern?.weekday ?? null,
          })
          .eq("id", user.id);
      }
      return computed;
    },
    [user, checks, cycleSensitive, profile?.pattern_detected]
  );

  return { ...state, cycleSensitive, loading, submit, reload: load };
}