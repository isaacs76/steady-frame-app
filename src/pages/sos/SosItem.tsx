import { useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Flame, Loader2, Play, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDietContract } from "@/hooks/useDietContract";
import { Button } from "@/components/ui/button";
import SosShell, { SosError, SosLoading } from "@/components/sos/SosShell";
import type { SosOutcome } from "@/lib/sos";

export default function SosItem() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const contract = useDietContract();
  const queryClient = useQueryClient();
  const [finishing, setFinishing] = useState(false);
  const [answer, setAnswer] = useState<SosOutcome | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const query = useQuery({ queryKey: ["sos-item", id, user?.id], enabled: !!user, queryFn: async () => {
    const result = await supabase.from("sos_items").select("*").eq("id", id ?? "").maybeSingle();
    if (result.error) throw result.error;
    return result.data;
  }});
  const finish = async (outcome: SosOutcome) => {
    if (!user || !query.data || busy) return;
    setBusy(true); setError("");
    try {
      let sessionId = params.get("session");
      if (!sessionId) {
        const created = await supabase.from("sos_sessions").insert({ user_id: user.id, item_id: query.data.id, category_id: query.data.category_id }).select("id").single();
        if (created.error) throw created.error;
        sessionId = created.data.id;
      }
      const updated = await supabase.from("sos_sessions").update({ outcome }).eq("id", sessionId).eq("user_id", user.id).eq("item_id", query.data.id).select("id").single();
      if (updated.error) throw updated.error;
      await contract.reload();
      await queryClient.invalidateQueries({ queryKey: ["sos-sessions"] });
      setAnswer(outcome);
    } catch { setError("Ta réponse n’a pas été enregistrée. Tu peux réessayer."); }
    finally { setBusy(false); }
  };
  return <SosShell back="/sos">{query.isPending ? <SosLoading /> : query.isError ? <SosError retry={() => query.refetch()} /> : !query.data ? <section className="space-y-5 py-12"><h1 className="text-2xl font-semibold">Ce contenu n’est pas accessible.</h1><Button asChild><Link to="/sos/paywall">Découvrir SOS Pro</Link></Button></section> : answer ? <section className="space-y-6 py-12 text-center">
    <Check className="mx-auto h-10 w-10 text-primary" /><h1 className="text-3xl font-semibold">{answer === "tenu" ? "Un pas de plus." : "Ce n’est pas la fin."}</h1><p className="text-muted-foreground">{answer === "tenu" ? "Tu t’es donné le temps de choisir. Bravo." : "Une difficulté n’efface pas tes efforts. On continue, sans culpabiliser."}</p>
    <p className="flex items-center justify-center gap-2"><Flame className="text-primary" />{contract.streak} jour{contract.streak !== 1 ? "s" : ""} dans ta série</p>
    <Button asChild className="w-full"><Link to="/dashboard">Revenir à ma journée</Link></Button>
  </section> : finishing ? <section className="space-y-6 py-12"><p className="text-sm text-primary">Un moment pour faire le point</p><h1 className="text-3xl font-semibold">Alors, tu as tenu ?</h1><p className="text-muted-foreground">Quelle que soit ta réponse, on avance ensemble.</p>{error && <p role="alert" className="text-destructive">{error}</p>}<div className="grid grid-cols-2 gap-3"><Button disabled={busy} size="lg" className="press-tap" onClick={() => finish("tenu")}>{busy ? <Loader2 className="animate-spin" /> : <Check />}Oui</Button><Button disabled={busy} size="lg" variant="secondary" className="press-tap" onClick={() => finish("craque")}><X />Non</Button></div></section> : <section>
    <p className="text-sm text-primary">{query.data.is_free ? "SOS · Gratuit" : "SOS Pro"}</p><h1 className="mb-8 mt-3 text-3xl font-semibold">{query.data.title}</h1>
    <div className="whitespace-pre-wrap text-lg leading-relaxed">{query.data.body || "Ce contenu arrive bientôt."}</div>
    {query.data.type === "audio" && <div className="mt-8 border-y border-border py-5"><Button disabled variant="secondary" className="w-full"><Play />Bientôt disponible</Button></div>}
    <Button className="mt-12 w-full press-tap" size="lg" onClick={() => setFinishing(true)}>Faire le point<Check /></Button>
  </section>}</SosShell>;
}