import { createClient } from "npm:@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ADMIN_EMAIL = "aboubakarisangol@outlook.fr";
const ADMIN_PASSWORD = "Kairos-Admin-2026!";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { email } = await req.json();
    if (!email || String(email).trim().toLowerCase() !== ADMIN_EMAIL) {
      return new Response(JSON.stringify({ error: "forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Ensure the reserved admin account exists without exposing credentials to the browser.
    const { data: list, error: listErr } = await admin.auth.admin.listUsers();
    if (listErr) throw listErr;
    let user = list.users.find((u) => u.email?.toLowerCase() === ADMIN_EMAIL);

    if (user) {
      await admin.auth.admin.updateUserById(user.id, {
        email_confirm: true,
        password: ADMIN_PASSWORD,
      });
    } else {
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        email_confirm: true,
        user_metadata: { first_name: "Aboubakari" },
      });
      if (createErr) throw createErr;
      user = created.user ?? undefined;
    }

    if (!user?.id) throw new Error("Admin user unavailable");

    const { error: profileErr } = await admin.from("profiles").upsert({
      id: user.id,
      first_name: "Aboubakari",
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    });
    if (profileErr) throw profileErr;

    const { error: rolesErr } = await admin.from("user_roles").upsert(
      [
        { user_id: user.id, role: "admin" },
        { user_id: user.id, role: "coach" },
      ],
      { onConflict: "user_id,role" }
    );
    if (rolesErr) throw rolesErr;

    return new Response(JSON.stringify({ ok: true, password: ADMIN_PASSWORD }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});