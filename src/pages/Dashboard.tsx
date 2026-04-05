import { TrendingUp, Moon, Flame, Target, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { getDailyQuote } from "@/data/mindsetQuotes";
import { useProfile } from "@/hooks/useProfile";
import DailyPlan from "@/components/DailyPlan";
import CraquageMode from "@/components/CraquageMode";

const weekData = [
  { day: "Lun", score: 72 },
  { day: "Mar", score: 78 },
  { day: "Mer", score: 65 },
  { day: "Jeu", score: 82 },
  { day: "Ven", score: 88 },
  { day: "Sam", score: 74 },
  { day: "Dim", score: 80 },
];

const metrics = [
  { label: "Discipline", value: "82%", icon: Target, trend: "+5%" },
  { label: "Énergie", value: "7/10", icon: Flame, trend: "+1" },
  { label: "Sommeil", value: "7.5h", icon: Moon, trend: "+0.5h" },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const dailyQuote = getDailyQuote();
  const { profile } = useProfile();

  const greeting = profile?.first_name
    ? `Bonjour ${profile.first_name} 👋`
    : "Bonjour 👋";

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">{greeting}</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Voici ton résumé du jour
        </p>
      </div>

      {/* Daily Mindset Quote */}
      <div className="glass-card p-4 border-l-2 border-primary/50">
        <p className="text-xs italic text-muted-foreground">💡 Mindset du jour</p>
        <p className="text-sm font-medium mt-1">"{dailyQuote.quote}"</p>
      </div>

      {/* Score Card */}
      <div className="glass-card p-5 flex items-center gap-5 premium-shadow">
        <div className="score-ring w-20 h-20 shrink-0">
          <div className="text-center">
            <span className="text-2xl font-bold gradient-text">78</span>
            <p className="text-[9px] text-muted-foreground">/ 100</p>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">Score du jour</p>
          <p className="text-muted-foreground text-xs mt-1 leading-relaxed">
            Aujourd'hui, ton focus doit être la constance. Reste simple et tiens ton cadre.
          </p>
          <button
            onClick={() => navigate("/check")}
            className="inline-flex items-center gap-1 text-primary text-xs font-medium mt-2 hover:underline"
          >
            Faire mon check <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Daily Plan */}
      <DailyPlan />

      {/* Craquage Mode */}
      <CraquageMode />

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="glass-card p-3.5 space-y-2">
            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
              <m.icon className="w-3.5 h-3.5 text-primary" />
            </div>
            <p className="text-lg font-bold">{m.value}</p>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-muted-foreground">{m.label}</span>
              <span className="text-[10px] text-primary font-medium">{m.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Évolution hebdo</h2>
          <div className="flex items-center gap-1 text-primary text-xs">
            <TrendingUp className="w-3 h-3" />
            <span className="font-medium">+8%</span>
          </div>
        </div>
        <div className="h-36">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(160, 84%, 39%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(0, 0%, 55%)", fontSize: 10 }}
              />
              <YAxis hide domain={[50, 100]} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="hsl(160, 84%, 39%)"
                strokeWidth={2}
                fill="url(#scoreGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate("/nutrition")}
          className="glass-card p-4 text-left hover:border-primary/30 transition-colors"
        >
          <span className="text-lg">🍽️</span>
          <p className="text-sm font-medium mt-2">Recettes</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Explorer la bibliothèque</p>
        </button>
        <button
          onClick={() => navigate("/progression")}
          className="glass-card p-4 text-left hover:border-primary/30 transition-colors"
        >
          <span className="text-lg">📊</span>
          <p className="text-sm font-medium mt-2">Progression</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Voir ton historique</p>
        </button>
      </div>
    </div>
  );
};

export default Dashboard;
