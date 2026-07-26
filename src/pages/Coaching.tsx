import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Crown, Check, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";

const GOLD = "hsl(43 74% 55%)";
const CONTACT_EMAIL = "aboubakarisangol@outlook.fr";

const benefits = [
  "Plan nutrition personnalisé, ajusté chaque semaine",
  "Programme d'entraînement adapté à ton niveau et ton matériel",
  "Module Cycle féminin complet et piloté par ton coach",
  "Suivi coach en temps réel (messages écrits et vocaux)",
  "Bilan mensuel : énergie, composition corporelle, objectifs",
];

const Coaching = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ name: "", email: user?.email ?? "", message: "" });

  const send = () => {
    const subject = encodeURIComponent("Demande coaching Prime Lab");
    const body = encodeURIComponent(
      `Nom : ${form.name}\nEmail : ${form.email}\n\n${form.message}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-background px-5 py-6 max-w-2xl mx-auto space-y-5 animate-fade-in">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground press-tap"
      >
        <ArrowLeft className="w-4 h-4" /> Retour
      </button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-5 relative overflow-hidden premium-shadow"
        style={{ borderColor: "hsl(43 74% 55% / 0.45)" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `linear-gradient(140deg, hsl(43 74% 55% / 0.12), transparent 60%)` }}
        />
        <div className="relative space-y-2">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ background: "hsl(43 74% 55% / 0.16)" }}
          >
            <Crown className="w-5 h-5" style={{ color: GOLD }} />
          </div>
          <h1 className="text-xl font-bold">Coaching Prime Lab</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Un accompagnement humain et sur-mesure pour transformer ta nutrition, ton
            énergie et ta discipline. Kairos reste ton outil quotidien — le coach ajuste
            le pilotage.
          </p>
        </div>
      </motion.div>

      <div className="glass-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">Ce que tu débloques</h2>
        {benefits.map((b) => (
          <div key={b} className="flex items-start gap-2.5">
            <Check className="w-4 h-4 mt-0.5 shrink-0" style={{ color: GOLD }} />
            <p className="text-xs leading-relaxed">{b}</p>
          </div>
        ))}
      </div>

      <div
        className="glass-card p-5 flex items-center justify-between"
        style={{ borderColor: "hsl(43 74% 55% / 0.35)" }}
      >
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Tarif</p>
          <p className="text-2xl font-bold">150 – 300 €<span className="text-sm font-normal text-muted-foreground">/mois</span></p>
        </div>
        <p className="text-[10px] text-muted-foreground max-w-[45%] text-right leading-relaxed">
          Selon la formule et la fréquence de suivi. Sans engagement long.
        </p>
      </div>

      <div className="glass-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">Être recontacté</h2>
        <Input
          placeholder="Ton prénom"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="h-9 text-sm"
        />
        <Input
          placeholder="Ton email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="h-9 text-sm"
        />
        <Textarea
          placeholder="Ton objectif en une phrase"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="text-sm min-h-[80px]"
        />
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={send}
          className="w-full py-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 press-tap"
          style={{
            background: "hsl(43 74% 55% / 0.16)",
            border: "1px solid hsl(43 74% 55% / 0.5)",
            color: "hsl(43 74% 65%)",
          }}
        >
          <Mail className="w-4 h-4" /> Envoyer ma demande
        </motion.button>
        <p className="text-[10px] text-muted-foreground text-center">
          Réponse sous 48h ouvrées.
        </p>
      </div>
    </div>
  );
};

export default Coaching;
