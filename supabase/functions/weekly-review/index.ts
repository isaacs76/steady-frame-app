import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const WEEKDAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

const weekStartISO = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x.toISOString().split("T")[0];
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user) return json({ error: "Non authentifié" }, 401);

    const week_start = weekStartISO();

    // 1 seul bilan par semaine et par utilisateur : on sert le cache si présent.
    const { data: cached } = await supabase
      .from("weekly_reports")
      .select("content, days_held, jokers_used")
      .eq("user_id", user.id)
      .eq("week_start", week_start)
      .maybeSingle();
    if (cached) return json({ ...cached, cached: true });

    const { data: checks } = await supabase
      .from("diet_checks")
      .select("check_date, status")
      .eq("user_id", user.id)
      .gte("check_date", week_start)
      .order("check_date", { ascending: true });

    const rows = checks ?? [];
    if (rows.length < 3)
      return json({ error: "Pas assez de données cette semaine", notEnough: true }, 200);

    const days_held = rows.filter((r) => r.status === "held").length;
    const jokers_used = rows.filter((r) => r.status === "joker").length;
    const brokenDays = rows
      .filter((r) => r.status === "broken")
      .map((r) => WEEKDAYS[new Date(`${r.check_date}T12:00:00`).getDay()]);

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ error: "IA indisponible" }, 500);

    const prompt = `Semaine de l'utilisateur : ${days_held} jours tenus, ${jokers_used} joker(s) posé(s), ${brokenDays.length} craquage(s)${
      brokenDays.length ? ` (${brokenDays.join(", ")})` : ""
    }. Écris un bilan narratif de 3 à 4 phrases en français, tutoiement, ton calme et factuel. Jamais de culpabilisation, jamais d'exclamation. Souligne ce qui a tenu, nomme le moment difficile s'il revient, et propose une seule action concrète pour la semaine suivante.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
      body: JSON.stringify({
        model: "google/gemini-3.6-flash",
        messages: [
          {
            role: "system",
            content:
              "Tu es un coach nutrition bienveillant et sobre. Tu n'utilises ni emoji ni ton motivationnel excessif.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (res.status === 429) return json({ error: "Trop de demandes, réessaie plus tard" }, 429);
    if (res.status === 402) return json({ error: "Crédits IA épuisés" }, 402);
    if (!res.ok) return json({ error: "Génération impossible" }, 500);

    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content?.trim() ?? "";
    if (!content) return json({ error: "Génération vide" }, 500);

    await supabase
      .from("weekly_reports")
      .insert({ user_id: user.id, week_start, content, days_held, jokers_used });

    return json({ content, days_held, jokers_used, cached: false });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Erreur inconnue" }, 500);
  }
});