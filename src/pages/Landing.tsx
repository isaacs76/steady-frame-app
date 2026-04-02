import { useNavigate } from "react-router-dom";
import { ArrowRight, Shield, Target, TrendingUp, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-5">
        <span className="text-lg font-semibold tracking-tight">
          <span className="gradient-text">KAIROS</span>
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => navigate("/dashboard")}
        >
          Se connecter
        </Button>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center max-w-2xl mx-auto">
        <div className="animate-fade-in space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-4">
            <Zap className="w-3 h-3" />
            Système de cadrage quotidien
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.1]">
            Reprends le
            <br />
            <span className="gradient-text">contrôle.</span>
          </h1>

          <p className="text-muted-foreground text-base sm:text-lg max-w-md mx-auto leading-relaxed">
            Un cadre simple pour structurer ta nutrition, ta discipline et tenir tes objectifs dans le temps.
          </p>

          <div className="pt-4">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-6 text-base font-medium gap-2 animate-pulse-glow"
              onClick={() => navigate("/dashboard")}
            >
              Commencer
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-20 w-full animate-slide-up" style={{ animationDelay: "0.2s", opacity: 0 }}>
          {[
            { icon: Target, title: "Structure", desc: "Un cadre quotidien clair pour ne plus naviguer à vue" },
            { icon: Shield, title: "Discipline", desc: "Suivi de ta constance pour ancrer les bonnes habitudes" },
            { icon: TrendingUp, title: "Progression", desc: "Visualise ton évolution et reste aligné sur tes objectifs" },
          ].map((f) => (
            <div key={f.title} className="glass-card p-5 text-left space-y-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <f.icon className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-semibold text-sm">{f.title}</h3>
              <p className="text-muted-foreground text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 text-center">
        <p className="text-muted-foreground text-xs">
          KAIROS — Structure · Discipline · Résultats
        </p>
      </footer>
    </div>
  );
};

export default Landing;
