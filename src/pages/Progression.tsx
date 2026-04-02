import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, LineChart, Line } from "recharts";

const monthData = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  score: Math.floor(Math.random() * 30 + 55),
  active: Math.random() > 0.2,
}));

const weightData = [
  { week: "S1", weight: 82 },
  { week: "S2", weight: 81.5 },
  { week: "S3", weight: 81.2 },
  { week: "S4", weight: 80.8 },
  { week: "S5", weight: 80.3 },
  { week: "S6", weight: 79.9 },
];

const stats = [
  { label: "Jours actifs", value: "24/30" },
  { label: "Constance", value: "80%" },
  { label: "Score moyen", value: "74" },
  { label: "Meilleur score", value: "92" },
];

const Progression = () => {
  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Progression</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Ton évolution dans le temps
        </p>
      </div>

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
        <h2 className="text-sm font-semibold">Calendrier du mois</h2>
        <div className="grid grid-cols-7 gap-1.5">
          {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
            <span key={i} className="text-[9px] text-muted-foreground text-center font-medium">
              {d}
            </span>
          ))}
          {/* Offset for month start */}
          {[null, null].map((_, i) => (
            <div key={`empty-${i}`} />
          ))}
          {monthData.map((d) => (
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
            <BarChart data={monthData.slice(0, 14)}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "hsl(0,0%,55%)", fontSize: 9 }} />
              <YAxis hide domain={[0, 100]} />
              <Bar dataKey="score" fill="hsl(160, 84%, 39%)" radius={[3, 3, 0, 0]} opacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weight Evolution */}
      <div className="glass-card p-4 space-y-3">
        <h2 className="text-sm font-semibold">Évolution du poids</h2>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightData}>
              <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: "hsl(0,0%,55%)", fontSize: 10 }} />
              <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
              <Line type="monotone" dataKey="weight" stroke="hsl(160, 84%, 39%)" strokeWidth={2} dot={{ fill: "hsl(160, 84%, 39%)", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Progression;
