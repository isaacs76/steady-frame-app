import { useEffect, useMemo, useState } from "react";
import { Shield, CheckCircle2, XCircle, UserRound, KeyRound, Lock, Activity } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

type Role = "admin" | "coach" | "membre";

type Permission = {
  label: string;
  description: string;
  active: boolean;
};

const roleLabel: Record<Role, string> = {
  admin: "Administrateur",
  coach: "Coach",
  membre: "Membre",
};

const SessionStatus = () => {
  const { user, session, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCoach, setIsCoach] = useState(false);
  const [checkingRoles, setCheckingRoles] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      setIsCoach(false);
      setCheckingRoles(false);
      return;
    }

    const loadRoles = async () => {
      setCheckingRoles(true);
      const [adminRes, coachRes] = await Promise.all([
        supabase.rpc("has_role", { _user_id: user.id, _role: "admin" }),
        supabase.rpc("has_role", { _user_id: user.id, _role: "coach" }),
      ]);
      setIsAdmin(adminRes.data === true);
      setIsCoach(coachRes.data === true || adminRes.data === true);
      setCheckingRoles(false);
    };

    loadRoles();
  }, [user]);

  const role: Role = isAdmin ? "admin" : isCoach ? "coach" : "membre";
  const loading = authLoading || profileLoading || checkingRoles;

  const permissions = useMemo<Permission[]>(() => {
    const cycleActive = profile?.sex === "Femme" && profile?.cycle_module_enabled === true;
    return [
      {
        label: "Session authentifiée",
        description: "Accès sécurisé aux pages privées de KAIROS.",
        active: !!session && !!user,
      },
      {
        label: "Profil personnel",
        description: "Lecture et modification de tes informations personnelles.",
        active: !!user,
      },
      {
        label: "Check quotidien",
        description: "Création et consultation de tes propres checks.",
        active: !!user,
      },
      {
        label: "Calculateur calories",
        description: "Accès aux aliments et enregistrement de tes repas.",
        active: !!user,
      },
      {
        label: "Mode anti-craquage",
        description: "Aide immédiate pour gérer une envie sans culpabilisation.",
        active: !!user,
      },
      {
        label: "Cycle féminin",
        description: isAdmin
          ? "Aperçu privé admin disponible, sans accès aux données intimes."
          : "Recommandations adaptées au cycle, visibles uniquement par l'utilisatrice.",
        active: cycleActive || isAdmin,
      },
      {
        label: "Espace coach",
        description: "Vue d'accompagnement : membres, checks, repas et notes coach.",
        active: isCoach,
      },
      {
        label: "Administration",
        description: "Contrôle des rôles et accès de maintenance.",
        active: isAdmin,
      },
    ];
  }, [isAdmin, isCoach, profile, session, user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const expiresAt = session?.expires_at
    ? new Date(session.expires_at * 1000).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })
    : "—";

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary" />
          Statut session
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">Rôle et autorisations actives</p>
      </div>

      <div className="glass-card p-5 premium-shadow space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <UserRound className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold">{roleLabel[role]}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email ?? "Aucune session"}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-secondary/40 rounded-lg p-3">
            <p className="text-[10px] text-muted-foreground">Session</p>
            <p className="text-xs font-semibold mt-1">{session ? "Active" : "Inactive"}</p>
          </div>
          <div className="bg-secondary/40 rounded-lg p-3">
            <p className="text-[10px] text-muted-foreground">Expire</p>
            <p className="text-xs font-semibold mt-1">{expiresAt}</p>
          </div>
        </div>
      </div>

      <div className="glass-card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold">Autorisations</h2>
        </div>

        <div className="space-y-2">
          {permissions.map((permission) => (
            <div key={permission.label} className="flex items-start gap-3 py-2 border-b border-border/30 last:border-0">
              {permission.active ? (
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              ) : (
                <XCircle className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium">{permission.label}</p>
                  <span className={`text-[10px] font-medium ${permission.active ? "text-primary" : "text-muted-foreground"}`}>
                    {permission.active ? "Actif" : "Inactif"}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground leading-relaxed mt-0.5">{permission.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card p-4 border-l-2 border-primary/40 space-y-2">
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold">Confidentialité</h2>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Les données sensibles restent attachées au compte concerné. L'accès admin sert au contrôle fonctionnel,
          pas à l'affichage des informations intimes du cycle féminin.
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground pb-2">
        <Activity className="w-3 h-3" />
        <span>ID session : {user?.id.slice(0, 8) ?? "—"}</span>
      </div>
    </div>
  );
};

export default SessionStatus;