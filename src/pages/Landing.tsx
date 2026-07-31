import { useNavigate } from "react-router-dom";
import { ArrowRight, Flame, LifeBuoy, LineChart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Ambiance lumineuse discrète */}
      <div className="pointer-events-none absolute inset-0 premium-gradient opacity-70" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      <div className="relative flex flex-col min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight">
          <span className="gradient-text">KAIROS</span>
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => navigate("/auth")}
        >
          Se connecter
        </Button>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center max-w-2xl mx-auto">
        <div className="animate-fade-in space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-medium tracking-wide uppercase">
            <Sparkles className="w-3 h-3" />
            L'app anti-abandon
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.05]">
            Tenir,
            <br />
            <span className="gradient-text">jour après jour.</span>
          </h1>

          <p className="text-muted-foreground text-base sm:text-lg max-w-md mx-auto leading-relaxed">
            Kairos t'aide à tenir ta nutrition dans la durée. Un écart n'efface rien&nbsp;: on comprend pourquoi, et on repart — sans culpabilité.
          </p>

          <div className="pt-6">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-9 py-6 text-base font-medium gap-2 shadow-[0_10px_40px_-10px_hsl(var(--primary)/0.6)] hover:shadow-[0_14px_50px_-8px_hsl(var(--primary)/0.75)] transition-all duration-300 press-tap"
              onClick={() => navigate("/auth")}
            >
              Commencer
              <ArrowRight className="w-4 h-4" />
            </Button>
            <p className="text-[11px] text-muted-foreground mt-4">
              Gratuit · 30 secondes par jour
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-24 w-full animate-slide-up" style={{ animationDelay: "0.2s", opacity: 0 }}>
          {[
            { icon: Flame, title: "Ta série, protégée", desc: "Un contrat clair et deux jokers par mois : un écart prévu ne casse plus ta dynamique" },
            { icon: LifeBuoy, title: "Mode sécurité", desc: "Envie de craquer ? Un protocole guidé t'accompagne sur le moment, sans jugement" },
            { icon: LineChart, title: "Tes schémas, lisibles", desc: "Kairos repère les jours où tu lâches et t'aide à les anticiper" },
          ].map((f) => (
            <div key={f.title} className="glass-card p-5 text-left space-y-3 hover:border-primary/30 transition-colors duration-300">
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
      <footer className="px-6 py-8 text-center">
        <p className="text-muted-foreground text-xs">
          KAIROS — Tenir · Comprendre · Durer
        </p>
      </footer>
      </div>
    </div>
  );
};

export default Landing;
