import { useEffect, useState } from "react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, LineChart, Line } from "recharts";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const Progression = () => {
  const { user } = useAuth();
  const [checks, setChecks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from("daily_checks")
        .select("check_date, energy, mood, sleep_hours, nutrition_score, training")
        .eq("user_id", user.id)
        .order("check_date", { ascending: true })
        .limit(30);
      setChecks(data || []);
      setLoading(false);
    };
    load();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const activeDays = checks.filter((c) => c.energy).length;
  const avgScore = checks.length > 0
    ? Math.round(checks.reduce((a, c) => a + ((c.energy || 0) + (c.mood || 0) + (c.nutrition_score || 0)) / 3 * 20, 0) / checks.length)
    : 0;
  const bestScore = checks.length > 0
    ? Math.round(Math.max(...checks.map((c) => ((c.energy || 0) + (c.mood || 0) + (c.nutrition_score || 0)) / 3 * 20)))
    : 0;
  const consistency = checks.length > 0 ? Math.round((activeDays / 30) * 100) : 0;

  const stats = [
    { label: "Jours actifs", value: `${activeDays}/${Math.max(checks.length, 30)}` },
    { label: "Constance", value: `${consistency}%` },
    { label: "Score moyen", value: `${avgScore}` },
    { label: "Meilleur score", value: `${bestScore}` },
  ];

  const chartData = checks.map((c) => ({
    day: new Date(c.check_date).getDate(),
    score: Math.round(((c.energy || 0) + (c.mood || 0) + (c.nutrition_score || 0)) / 3 * 20),
    active: !!c.energy,
  }));

  const sleepData = checks
    .filter((c) => c.sleep_hours)
    .map((c, i) => ({
      idx: i + 1,
      sleep: Number(c.sleep_hours),
    }));

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Progression</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Ton évolution basée sur tes données
        </p>
      </div>

      {checks.length === 0 ? (
        <div className="glass-card p-8 text-center">
          <p className="text-sm text-muted-foreground">Aucune donnée encore. Fais ton premier check quotidien.</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="glass-card p-3.5">
                <p className="text-lg font-bold">{s.value}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Calendar */}
          <div className="glass-card p-4 space-y-3">
            <h2 className="text-sm font-semibold">Historique</h2>
            <div className="grid grid-cols-7 gap-1.5">
              {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
                <span key={i} className="text-[9px] text-muted-foreground text-center font-medium">
                  {d}
                </span>
              ))}
              {chartData.map((d) => (
                <div
                  key={d.day}
                  className={`aspect-square rounded-md flex items-center justify-center text-[9px] font-medium ${
                    d.active
                      ? "bg-primary/20 text-primary"
                      : "bg-secondary/50 text-muted-foreground"
                  }`}
                >
                  {d.day}
                </div>
              ))}
            </div>
          </div>

          {/* Score Chart */}
          <div className="glass-card p-4 space-y-3">
            <h2 className="text-sm font-semibold">Scores quotidiens</h2>
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.slice(-14)}>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 9 }} />
                  <YAxis hide domain={[0, 100]} />
                  <Bar dataKey="score" fill="hsl(var(--primary))" radius={[3, 3, 0, 0]} opacity={0.8} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Sleep Evolution */}
          {sleepData.length > 1 && (
            <div className="glass-card p-4 space-y-3">
              <h2 className="text-sm font-semibold">Évolution du sommeil</h2>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sleepData}>
                    <XAxis dataKey="idx" axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                    <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
                    <Line type="monotone" dataKey="sleep" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Progression;
