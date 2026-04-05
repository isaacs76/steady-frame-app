import { useEffect, useState } from "react";
import { Salad, Battery, Brain } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { getDailyPlan } from "@/data/dailyPlanRules";

const DailyPlan = () => {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [plan, setPlan] = useState(getDailyPlan());

  useEffect(() => {
    if (!user) return;

    const fetchLastCheck = async () => {
      const { data } = await supabase
        .from("daily_checks")
        .select("energy, mood, sleep_hours, nutrition_score, training")
        .eq("user_id", user.id)
        .order("check_date", { ascending: false })
        .limit(1)
        .single();

      setPlan(getDailyPlan(profile, data));
    };

    fetchLastCheck();
  }, [user, profile]);

  const sections = [
    { icon: Salad, label: "FUEL", emoji: "🥗", content: plan.fuel, color: "text-primary" },
    { icon: Battery, label: "RECOVER", emoji: "🔋", content: plan.recover, color: "text-primary" },
    { icon: Brain, label: "RESET", emoji: "🧠", content: plan.reset, color: "text-primary" },
  ];

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold">📋 Plan du jour</h2>
      {sections.map((s) => (
        <div key={s.label} className="glass-card p-4 space-y-1">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium flex items-center gap-1">
            {s.emoji} {s.label}
          </p>
          <p className="text-sm font-medium">{s.content}</p>
        </div>
      ))}
    </div>
  );
};

export default DailyPlan;
