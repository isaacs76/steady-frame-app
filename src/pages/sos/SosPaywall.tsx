import { useState } from "react";
import { Check, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import SosShell from "@/components/sos/SosShell";
import { purchase, restorePurchases } from "@/lib/billing";
import type { SosPlanId } from "@/lib/sos";

export default function SosPaywall() {
  const [plan, setPlan] = useState<SosPlanId>("annual");
  return <SosShell back="/sos">
    <p className="flex items-center gap-2 text-sm text-primary"><Sparkles className="h-4 w-4" />SOS Pro</p>
    <h1 className="mt-4 text-3xl font-semibold leading-tight">Tu as tenu 60 s. Voici ce qui te tient 10 minutes.</h1>
    <ul className="my-8 space-y-4">{["Des recadrages pour les moments difficiles", "Des exercices pour retrouver du calme", "Un soutien sans culpabilité, à ton rythme"].map(text => <li key={text} className="flex gap-3 text-sm"><Check className="h-5 w-5 shrink-0 text-primary" />{text}</li>)}</ul>
    <RadioGroup value={plan} onValueChange={value => { if (value === "annual" || value === "monthly") setPlan(value); }} aria-label="Choisir un abonnement" className="gap-3">
      <label htmlFor="annual" className={`cursor-pointer rounded-lg border p-5 ${plan === "annual" ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
        <span className="mb-3 inline-block rounded bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">7 jours gratuits</span>
        <span className="flex items-center gap-3"><RadioGroupItem value="annual" id="annual" /><span className="flex-1 font-semibold">Annuel</span><span className="font-semibold">39,99 €<span className="text-sm font-normal text-muted-foreground">/an</span></span></span>
        <span className="mt-2 block pl-7 text-sm text-muted-foreground">soit 3,33 €/mois</span>
      </label>
      <label htmlFor="monthly" className={`cursor-pointer rounded-lg border p-5 ${plan === "monthly" ? "border-primary bg-primary/5" : "border-border bg-card"}`}><span className="flex items-center gap-3"><RadioGroupItem value="monthly" id="monthly" /><span className="flex-1 font-semibold">Mensuel</span><span className="font-semibold">6,99 €<span className="text-sm font-normal text-muted-foreground">/mois</span></span></span></label>
    </RadioGroup>
    <Button className="mt-6 h-auto min-h-12 w-full whitespace-normal py-3 press-tap" onClick={() => purchase(plan)}>Essayer 7 jours gratuitement</Button>
    <Button variant="link" className="mt-2 w-full text-muted-foreground" onClick={restorePurchases}>Restaurer mes achats</Button>
    <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" />Aucun paiement disponible pour le moment</p>
    <p className="mt-5 text-xs leading-relaxed text-muted-foreground">À l’ouverture des achats : essai gratuit de 7 jours sur l’offre annuelle, puis 39,99 €/an. L’offre mensuelle est à 6,99 €/mois, sans essai gratuit. Renouvellement automatique sauf annulation. Résiliation à tout moment avant le renouvellement.</p>
  </SosShell>;
}