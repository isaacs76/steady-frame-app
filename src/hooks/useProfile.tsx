import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

interface Profile {
  id: string;
  first_name: string;
  last_name: string | null;
  goal: string | null;
  age: number | null;
  sex: string | null;
  height_cm: number | null;
  weight_kg: number | null;
  activity_level: string | null;
  onboarding_completed: boolean;
  cycle_module_enabled: boolean | null;
  cycle_last_period_date: string | null;
  cycle_length: number | null;
  pattern_detected: boolean | null;
  pattern_weekday: number | null;
  is_coaching_client: boolean | null;
}

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, goal, age, sex, height_cm, weight_kg, activity_level, onboarding_completed, cycle_module_enabled, cycle_last_period_date, cycle_length, pattern_detected, pattern_weekday, is_coaching_client")
        .eq("id", user.id)
        .maybeSingle();
      setProfile(data ?? null);
      setLoading(false);
    };

    fetchProfile();
  }, [user]);

  return { profile, loading };
}
