import { useState, useEffect } from "react";
import { User, Mail, Target, Activity, ChevronRight, LogOut, Ruler, Weight, Calendar, Users, KeyRound, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const goals = ["Perte de poids", "Prise de masse", "Remise en forme", "Maintien", "Performance"];
const activityLevels = ["Sédentaire", "Léger", "Modéré", "Actif", "Très actif"];
const sexOptions = ["Homme", "Femme"];

const Profile = () => {
  const { user, signOut } = useAuth();
  const { profile, loading } = useProfile();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [showEmail, setShowEmail] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    age: "",
    sex: "",
    height_cm: "",
    weight_kg: "",
    goal: "",
    activity_level: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        age: profile.age?.toString() || "",
        sex: profile.sex || "",
        height_cm: profile.height_cm?.toString() || "",
        weight_kg: profile.weight_kg?.toString() || "",
        goal: profile.goal || "",
        activity_level: profile.activity_level || "",
      });
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;
    const { error } = await supabase.from("profiles").update({
      first_name: form.first_name,
      last_name: form.last_name,
      age: form.age ? parseInt(form.age) : null,
      sex: form.sex || null,
      height_cm: form.height_cm ? parseFloat(form.height_cm) : null,
      weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : null,
      goal: form.goal || null,
      activity_level: form.activity_level || null,
    }).eq("id", user.id);

    if (error) {
      toast({ title: "Erreur", description: "Impossible de sauvegarder.", variant: "destructive" });
    } else {
      toast({ title: "Profil mis à jour ✅" });
      setEditing(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
    : "—";

  const maskEmail = (email?: string | null) => {
    if (!email) return "—";
    const [local, domain] = email.split("@");
    if (!domain) return "—";
    const visible = local.slice(0, 2);
    return `${visible}${"*".repeat(Math.max(local.length - 2, 1))}@${domain}`;
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold">Mon profil</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Ton espace personnel</p>
      </div>

      {/* Avatar & Name */}
      <div className="glass-card p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
          <User className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="font-semibold">{form.first_name || "Utilisateur"} {form.last_name || ""}</p>
          <p className="text-xs text-muted-foreground">Membre depuis {memberSince}</p>
        </div>
      </div>

      {editing ? (
        <div className="space-y-4">
          {/* Editable form */}
          <div className="glass-card p-4 space-y-3">
            <h2 className="text-sm font-semibold">Informations personnelles</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-muted-foreground">Prénom</label>
                <Input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="h-9 text-sm" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground">Nom</label>
                <Input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="h-9 text-sm" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground">Âge</label>
                <Input type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="h-9 text-sm" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground">Sexe</label>
                <div className="flex gap-2 mt-1">
                  {sexOptions.map((s) => (
                    <button key={s} onClick={() => setForm({ ...form, sex: s })} className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${form.sex === s ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground">Taille (cm)</label>
                <Input type="number" value={form.height_cm} onChange={(e) => setForm({ ...form, height_cm: e.target.value })} className="h-9 text-sm" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground">Poids (kg)</label>
                <Input type="number" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} className="h-9 text-sm" />
              </div>
            </div>
          </div>

          <div className="glass-card p-4 space-y-3">
            <h2 className="text-sm font-semibold">Objectif</h2>
            <div className="flex flex-wrap gap-2">
              {goals.map((g) => (
                <button key={g} onClick={() => setForm({ ...form, goal: g })} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${form.goal === g ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-4 space-y-3">
            <h2 className="text-sm font-semibold">Niveau d'activité</h2>
            <div className="flex flex-wrap gap-2">
              {activityLevels.map((a) => (
                <button key={a} onClick={() => setForm({ ...form, activity_level: a })} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${form.activity_level === a ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setEditing(false)}>Annuler</Button>
            <Button className="flex-1 bg-primary text-primary-foreground" onClick={handleSave}>Sauvegarder</Button>
          </div>
        </div>
      ) : (
        <>
          {/* Info Cards */}
          <div className="glass-card p-4 space-y-3">
            <h2 className="text-sm font-semibold">Informations</h2>
            <div className="flex items-center justify-between py-2 border-b border-border/30">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Email</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium">
                  {showEmail ? user?.email || "—" : maskEmail(user?.email)}
                </span>
                <button
                  onClick={() => setShowEmail((v) => !v)}
                  className="text-muted-foreground hover:text-foreground press-tap"
                  aria-label={showEmail ? "Masquer l'email" : "Afficher l'email"}
                >
                  {showEmail ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            {[
              { icon: Target, label: "Objectif", value: form.goal || "Non défini" },
              { icon: Activity, label: "Activité", value: form.activity_level || "Non défini" },
              { icon: Users, label: "Sexe", value: form.sex || "Non défini" },
              { icon: Calendar, label: "Âge", value: form.age ? `${form.age} ans` : "Non défini" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                </div>
                <span className="text-xs font-medium">{item.value}</span>
              </div>
            ))}
          </div>

          {/* Body */}
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-card p-3.5 text-center">
              <Weight className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <p className="text-lg font-bold">{form.weight_kg ? `${form.weight_kg} kg` : "—"}</p>
              <p className="text-[10px] text-muted-foreground">Poids actuel</p>
            </div>
            <div className="glass-card p-3.5 text-center">
              <Ruler className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <p className="text-lg font-bold">{form.height_cm ? `${form.height_cm} cm` : "—"}</p>
              <p className="text-[10px] text-muted-foreground">Taille</p>
            </div>
          </div>

          {/* Menu */}
          <div className="glass-card divide-y divide-border/30">
            <button onClick={() => setEditing(true)} className="w-full flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-muted-foreground" />
                <div className="text-left">
                  <p className="text-sm font-medium">Modifier mon profil</p>
                  <p className="text-[10px] text-muted-foreground">Modifier tes informations</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
            <button onClick={() => navigate("/session")} className="w-full flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors">
              <div className="flex items-center gap-3">
                <KeyRound className="w-4 h-4 text-muted-foreground" />
                <div className="text-left">
                  <p className="text-sm font-medium">Statut session</p>
                  <p className="text-[10px] text-muted-foreground">Rôle, permissions et accès</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
            <button onClick={handleSignOut} className="w-full flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors">
              <div className="flex items-center gap-3">
                <LogOut className="w-4 h-4 text-muted-foreground" />
                <div className="text-left">
                  <p className="text-sm font-medium">Déconnexion</p>
                  <p className="text-[10px] text-muted-foreground">Se déconnecter</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Profile;
