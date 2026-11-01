import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BatteryLow, Candy, ChevronRight, Moon, Wind } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import SosShell, { SosError, SosLoading } from "@/components/sos/SosShell";
import SosBreathing from "@/components/sos/SosBreathing";

const icons = { "craving-sucre": Candy, soiree: Moon, stress: Wind, fatigue: BatteryLow };
export default function SosHome() {
  const [done, setDone] = useState(false);
  const complete = useCallback(() => setDone(true), []);
  const query = useQuery({ queryKey: ["sos-categories"], queryFn: async () => {
    const { data, error } = await supabase.from("sos_categories").select("id,slug,title,subtitle").eq("is_active", true).order("sort_order");
    if (error) throw error;
    return data;
  }});
  return <SosShell>{!done ? <SosBreathing onDone={complete} /> : <>
    <p className="text-sm text-primary">Tu as pris une minute pour toi.</p>
    <h1 className="mt-3 text-3xl font-semibold">Qu’est-ce qui pèse ?</h1>
    <p className="mb-8 mt-4 text-muted-foreground">On avance un petit pas à la fois.</p>
    {query.isPending ? <SosLoading /> : query.isError ? <SosError retry={() => query.refetch()} /> : query.data.length === 0 ? <p className="py-8 text-muted-foreground">Aucune catégorie disponible pour le moment.</p> : <div className="grid gap-3">
      {query.data.map(category => { const Icon = icons[category.slug as keyof typeof icons] ?? Wind;
        return <Button key={category.id} asChild variant="secondary" className="h-auto justify-start gap-4 whitespace-normal rounded-lg border border-border bg-card px-5 py-6 text-left hover:bg-secondary"><Link to={`/sos/${category.slug}`}><Icon className="h-6 w-6 text-primary" /><span className="flex-1 text-lg">{category.title}</span><ChevronRight className="text-muted-foreground" /></Link></Button>;
      })}
    </div>}
  </>}</SosShell>;
}