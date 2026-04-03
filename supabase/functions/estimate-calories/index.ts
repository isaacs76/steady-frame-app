import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { meal } = await req.json();
    if (!meal || typeof meal !== "string" || meal.trim().length === 0) {
      return new Response(JSON.stringify({ error: "Décris ton repas pour obtenir une estimation." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `Tu es un expert en nutrition. L'utilisateur va te décrire un repas ou un aliment. Tu dois fournir une estimation nutritionnelle.

Réponds UNIQUEMENT avec un JSON valide au format suivant, sans texte avant ni après :
{
  "name": "Nom du repas/aliment",
  "calories": nombre_en_kcal,
  "proteins": nombre_en_grammes,
  "carbs": nombre_en_grammes,
  "fats": nombre_en_grammes,
  "fiber": nombre_en_grammes,
  "summary": "Un conseil court et utile (1-2 phrases max)",
  "items": [
    { "name": "aliment 1", "calories": nombre, "quantity": "quantité estimée" },
    { "name": "aliment 2", "calories": nombre, "quantity": "quantité estimée" }
  ]
}

Sois réaliste dans tes estimations. Si la description est vague, estime des portions standard françaises. Réponds toujours en français.`
          },
          {
            role: "user",
            content: meal.trim()
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "estimate_nutrition",
              description: "Retourne l'estimation nutritionnelle d'un repas",
              parameters: {
                type: "object",
                properties: {
                  name: { type: "string", description: "Nom du repas" },
                  calories: { type: "number", description: "Calories totales en kcal" },
                  proteins: { type: "number", description: "Protéines en grammes" },
                  carbs: { type: "number", description: "Glucides en grammes" },
                  fats: { type: "number", description: "Lipides en grammes" },
                  fiber: { type: "number", description: "Fibres en grammes" },
                  summary: { type: "string", description: "Conseil nutritionnel court" },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" },
                        calories: { type: "number" },
                        quantity: { type: "string" }
                      },
                      required: ["name", "calories", "quantity"]
                    }
                  }
                },
                required: ["name", "calories", "proteins", "carbs", "fats", "fiber", "summary", "items"]
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "estimate_nutrition" } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Trop de requêtes, réessaie dans un moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Crédits IA épuisés." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "Erreur du service IA" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    
    // Extract from tool call response
    let nutrition;
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      try {
        nutrition = JSON.parse(toolCall.function.arguments);
      } catch {
        // Fallback: try parsing content directly
        const content = data.choices?.[0]?.message?.content || "";
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) nutrition = JSON.parse(jsonMatch[0]);
      }
    } else {
      const content = data.choices?.[0]?.message?.content || "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) nutrition = JSON.parse(jsonMatch[0]);
    }

    if (!nutrition) {
      return new Response(JSON.stringify({ error: "Impossible d'analyser ce repas. Réessaie avec plus de détails." }), {
        status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(nutrition), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("estimate-calories error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erreur inconnue" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
