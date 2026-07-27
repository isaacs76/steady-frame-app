import { useEffect, useState } from "react";
import { TrendingUp, Moon, Flame, Target, ArrowRight, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { getDailyQuote } from "@/data/mindsetQuotes";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import DailyPlan from "@/components/DailyPlan";
import AnimatedScoreRing from "@/components/AnimatedScoreRing";
import CoachNudgeCard from "@/components/CoachNudgeCard";
import DisciplineContract from "@/components/DisciplineContract";
import CycleModule from "@/components/CycleModule";
import CraquageMode from "@/components/CraquageMode";
import PrimeLabCard from "@/components/PrimeLabCard";
import ConversionTriggers from "@/components/ConversionTriggers";
import WeeklyReport from "@/components/WeeklyReport";
import { useDailyState } from "@/hooks/useDailyState";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dailyQuote = getDailyQuote();
  const { profile } = useProfile();
  const { mode } = useDailyState();
  const [weekData, setWeekData] = useState<{ day: string; score: number }[]>([]);
  const [hasCheck, setHasCheck] = useState(false);
  const [stats, setStats] = useState({ energy: "–", sleep: "–", streak: 0, todayDone: false });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data: checks } = await supabase
        .from("daily_checks")
        .select("check_date, energy, mood, sleep_hours, nutrition_score")
        .eq("user_id", user.id)
        .order("check_date", { ascending: false })
        .limit(7);

      if (checks && checks.length > 0) {
        setHasCheck(true);
        const days = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
        const chartData = checks.reverse().map((c) => {
          const d = new Date(c.check_date);
          const avg = Math.round(
            ((c.energy || 0) + (c.mood || 0) + (c.nutrition_score || 0)) / 3 * 20
          );
          return { day: days[d.getDay()], score: Math.min(avg, 100) };
        });
        setWeekData(chartData);

        const latest = checks[checks.length - 1];
        const today = new Date().toISOString().split("T")[0];
        
        let streak = 0;
        const sorted = [...checks].reverse();
        for (const c of sorted) {
          if (c.energy) streak++;
          else break;
        }

        setStats({
          energy: latest.energy ? `${latest.energy}/5` : "–",
          sleep: latest.sleep_hours ? `${Math.round(Number(latest.sleep_hours))}/5` : "–",
          streak,
          todayDone: sorted[0]?.check_date === today,
        });
      }
    };
    load();
  }, [user]);

  const greeting = profile?.first_name
    ? `Bonjour ${profile.first_name}`
    : "Bonjour";

  const todayFormatted = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const totalScore = hasCheck && weekData.length > 0
    ? Math.round(weekData.reduce((a, b) => a + b.score, 0) / weekData.length)
    : null;

  const auraClass =
    mode === "critical" ? "aura-recovery" : mode === "optimal" ? "aura-energy" : "";

  return (
    <div className={`space-y-5 animate-fade-in -mx-4 sm:-mx-6 px-4 sm:px-6 ${auraClass}`}>
      <div>
        <h1 className="text-xl font-bold">{greeting}</h1>
        <p className="text-muted-foreground text-sm mt-0.5 capitalize">{todayFormatted}</p>
      </div>

      {/* Mindset */}
      <div className="glass-card p-4 border-l-2 border-primary/50">
        <p className="text-sm font-medium leading-relaxed">"{dailyQuote.quote}"</p>
      </div>

      {/* 1. Contrat de discipline — cœur de l'app */}
      <DisciplineContract />

      {/* 2. Coach nudge */}
      <CoachNudgeCard />

      {/* 3. Mode anti-craquage — accessible immédiatement */}
      <CraquageMode />

      {/* 4. Coaching Prime Lab + déclencheurs de conversion */}
      <ConversionTriggers />
      <PrimeLabCard />

      {/* 5. Bilan hebdomadaire narratif */}
      <WeeklyReport />

      {/* Score secondaire */}
      <div className="glass-card p-5 flex items-center gap-5 premium-shadow">
        <AnimatedScoreRing score={totalScore} size={80} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">Score moyen</p>
          <p className="text-muted-foreground text-xs mt-1 leading-relaxed">
            {!hasCheck
              ? "Aucun check enregistré. Fais ton premier check pour débloquer ton score."
              : stats.todayDone
                ? "Check du jour effectué. Reste constant."
                : "Score basé sur tes derniers checks. Fais celui du jour pour l'actualiser."}
          </p>
          {!stats.todayDone && (
            <button
              onClick={() => navigate("/check")}
              className="inline-flex items-center gap-1 text-primary text-xs font-medium mt-2 hover:underline"
            >
              Faire mon check <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card p-3.5 space-y-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Flame className="w-3.5 h-3.5 text-primary" />
          </div>
          <p className="text-lg font-bold">{stats.energy}</p>
          <span className="text-[10px] text-muted-foreground">Énergie</span>
        </div>
        <div className="glass-card p-3.5 space-y-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Moon className="w-3.5 h-3.5 text-primary" />
          </div>
          <p className="text-lg font-bold">{stats.sleep}</p>
          <span className="text-[10px] text-muted-foreground">Sommeil</span>
        </div>
        <div className="glass-card p-3.5 space-y-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <Target className="w-3.5 h-3.5 text-primary" />
          </div>
          <p className="text-lg font-bold">{stats.streak}<span className="text-xs text-muted-foreground font-medium ml-0.5">/7j</span></p>
          <span className="text-[10px] text-muted-foreground">Série</span>
        </div>
      </div>

      {/* Daily Plan */}
      <DailyPlan />

      {/* Cycle Module (femmes uniquement) */}
      <CycleModule />

      {/* Chart */}
      {weekData.length > 0 && (
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Évolution récente</h2>
            <div className="flex items-center gap-1 text-primary text-xs">
              <TrendingUp className="w-3 h-3" />
              <span className="font-medium">{weekData.length}j</span>
            </div>
          </div>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                />
                <YAxis hide domain={[0, 100]} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#scoreGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Quick Action */}
      <button
        onClick={() => navigate("/nutrition")}
        className="w-full glass-card p-4 text-left hover:border-primary/30 transition-colors flex items-center justify-between"
      >
        <div>
          <p className="text-sm font-medium">Nutrition</p>
          <p className="text-[10px] text-muted-foreground mt-1">Recettes, assiettes et calculateur</p>
        </div>
        <ArrowRight className="w-4 h-4 text-muted-foreground" />
      </button>
    </div>
  );
};

export default Dashboard;
