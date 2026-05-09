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
        .select("id, first_name, last_name, goal, age, sex, height_cm, weight_kg, activity_level, onboarding_completed")
        .eq("id", user.id)
        .maybeSingle();
      setProfile(data ?? null);
      setLoading(false);
    };

    fetchProfile();
  }, [user]);

  return { profile, loading };
}
