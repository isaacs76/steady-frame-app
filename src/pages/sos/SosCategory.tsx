import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, FileText, Lock, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEntitlement } from "@/hooks/useEntitlement";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import SosShell, { SosError, SosLoading } from "@/components/sos/SosShell";

export default function SosCategory() {
  const { slug } = useParams();
  const { user } = useAuth();
  const entitlement = useEntitlement();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const query = useQuery({ queryKey: ["sos-category", slug, user?.id], enabled: !!user, queryFn: async () => {
    const category = await supabase.from("sos_categories").select("id,title").eq("slug", slug ?? "").eq("is_active", true).maybeSingle();
    if (category.error) throw category.error;
    if (!category.data) return null;
    const items = await supabase.from("sos_items_public").select("id,category_id,type,title,duration_sec,is_free,sort_order").eq("category_id", category.data.id).order("sort_order");
    if (items.error) throw items.error;
    return { category: category.data, items: items.data };
  }});
  const open = async (id: string, categoryId: string, locked: boolean) => {
    if (!user || busy) return;
    setBusy(id); setError("");
    const result = await supabase.from("sos_sessions").insert({ user_id: user.id, item_id: id, category_id: categoryId, paywall_shown: locked }).select("id").single();
    setBusy(null);
    if (result.error) { setError("Impossible de démarrer cette session. Réessaie dans un instant."); return; }
    if (locked) navigate("/sos/paywall", { state: { sessionId: result.data.id } });
    else navigate(`/sos/item/${id}?session=${result.data.id}`);
  };
  return <SosShell back="/sos">{query.isPending || entitlement.loading ? <SosLoading /> : query.isError || entitlement.error ? <SosError retry={() => query.refetch()} /> : !query.data ? <p>Cette catégorie n’est pas disponible.</p> : <>
    <p className="text-sm text-primary">Un pas après l’autre</p><h1 className="mb-3 mt-3 text-3xl font-semibold">{query.data.category.title}</h1>
    <p className="mb-8 text-muted-foreground">Tu n’as pas à traverser ça seul.</p>
    {error && <p role="alert" className="mb-4 text-destructive">{error}</p>}
    <div className="space-y-3">{query.data.items.length === 0 && <p className="text-muted-foreground">Les contenus arrivent bientôt.</p>}{query.data.items.map(item => {
      if (!item.id || !item.category_id) return null;
      const locked = !item.is_free && !entitlement.hasEntitlement;
      const id = item.id, categoryId = item.category_id;
      return <Button key={id} variant="secondary" disabled={!!busy} onClick={() => open(id, categoryId, locked)} className="h-auto w-full justify-start gap-4 whitespace-normal rounded-lg border border-border bg-card px-5 py-5 text-left hover:bg-secondary">
        <FileText className="text-primary" /><span className="flex-1"><span className="block text-base">{item.title}</span><span className="mt-1 block text-xs text-muted-foreground">{item.is_free ? "Gratuit" : "SOS Pro"}{item.duration_sec ? ` · ${item.duration_sec} s` : ""}</span></span>
        {busy === id ? <Loader2 className="animate-spin" /> : locked ? <Lock aria-label="Verrouillé" className="text-muted-foreground" /> : <ArrowRight />}
      </Button>;
    })}</div>
  </>}</SosShell>;
}