import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Users, FileText, ChevronDown, ChevronUp, Send, Shield, UtensilsCrossed, Eye, EyeOff, Heart, AlertTriangle, Mic, Lock, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CycleModule from "@/components/CycleModule";
import CraquageMode from "@/components/CraquageMode";
import VoiceRecorder from "@/components/coach/VoiceRecorder";
import { useCoachingClient } from "@/hooks/useCoachingClient";

interface Member {
  id: string;
  first_name: string;
  last_name: string | null;
  goal: string | null;
  created_at: string;
}

interface DailyCheck {
  id: string;
  check_date: string;
  energy: number | null;
  sleep_hours: number | null;
  mood: number | null;
  training: boolean | null;
  nutrition_score: number | null;
  notes: string | null;
}

interface CoachNote {
  id: string;
  content: string;
  created_at: string;
}

interface MealSummary {
  id: string;
  name: string;
  meal_date: string;
  total_calories: number;
  total_proteins: number;
  total_carbs: number;
  total_fats: number;
}

const CoachAdmin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isCoach, setIsCoach] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const { isCoachingClient, loading: clientLoading } = useCoachingClient();
  const [showPreview, setShowPreview] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [expandedMember, setExpandedMember] = useState<string | null>(null);
  const [memberChecks, setMemberChecks] = useState<Record<string, DailyCheck[]>>({});
  const [memberNotes, setMemberNotes] = useState<Record<string, CoachNote[]>>({});
  const [memberMeals, setMemberMeals] = useState<Record<string, MealSummary[]>>({});
  const [newNote, setNewNote] = useState("");
  const [noteMemberId, setNoteMemberId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    checkRole();
  }, [user]);

  const checkRole = async () => {
    const { data } = await supabase.rpc("has_role", { _user_id: user!.id, _role: "coach" });
    const { data: adminData } = await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" });
    setIsAdmin(adminData === true);
    setIsCoach(data === true || adminData === true);
    if (data || adminData) {
      loadMembers();
    }
    setLoading(false);
  };

  const loadMembers = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, goal, created_at")
      .order("created_at", { ascending: false });
    setMembers(data || []);
  };

  const toggleMember = async (memberId: string) => {
    if (expandedMember === memberId) {
      setExpandedMember(null);
      return;
    }
    setExpandedMember(memberId);

    const [checksRes, notesRes, mealsRes] = await Promise.all([
      supabase
        .from("daily_checks")
        .select("*")
        .eq("user_id", memberId)
        .order("check_date", { ascending: false })
        .limit(7),
      supabase
        .from("coach_notes")
        .select("id, content, created_at")
        .eq("member_id", memberId)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("meals")
        .select("id, name, meal_date")
        .eq("user_id", memberId)
        .order("meal_date", { ascending: false })
        .limit(10),
    ]);

    setMemberChecks((prev) => ({ ...prev, [memberId]: checksRes.data || [] }));
    setMemberNotes((prev) => ({ ...prev, [memberId]: notesRes.data || [] }));

    // Calculate meal totals
    const meals = mealsRes.data || [];
    if (meals.length > 0) {
      const mealIds = meals.map((m) => m.id);
      const { data: items } = await supabase
        .from("meal_items")
        .select("meal_id, quantity_grams, food_id, foods(calories_per_100g, proteins_per_100g, carbs_per_100g, fats_per_100g)")
        .in("meal_id", mealIds);

      const mealSummaries: MealSummary[] = meals.map((meal) => {
        const mealItemsData = (items || []).filter((it: any) => it.meal_id === meal.id);
        const totals = mealItemsData.reduce(
          (acc: any, it: any) => {
            const q = Number(it.quantity_grams) / 100;
            const f = it.foods as any;
            return {
              calories: acc.calories + Number(f?.calories_per_100g || 0) * q,
              proteins: acc.proteins + Number(f?.proteins_per_100g || 0) * q,
              carbs: acc.carbs + Number(f?.carbs_per_100g || 0) * q,
              fats: acc.fats + Number(f?.fats_per_100g || 0) * q,
            };
          },
          { calories: 0, proteins: 0, carbs: 0, fats: 0 }
        );
        return {
          id: meal.id,
          name: meal.name,
          meal_date: meal.meal_date,
          total_calories: Math.round(totals.calories),
          total_proteins: Math.round(totals.proteins),
          total_carbs: Math.round(totals.carbs),
          total_fats: Math.round(totals.fats),
        };
      });
      setMemberMeals((prev) => ({ ...prev, [memberId]: mealSummaries }));
    } else {
      setMemberMeals((prev) => ({ ...prev, [memberId]: [] }));
    }
  };

  const addNote = async (memberId: string) => {
    if (!newNote.trim() || !user) return;
    const { error } = await supabase.from("coach_notes").insert({
      coach_id: user.id,
      member_id: memberId,
      content: newNote.trim(),
    });
    if (error) {
      toast.error("Erreur lors de l'ajout de la note");
      return;
    }
    toast.success("Note ajoutée");
    setNewNote("");
    setNoteMemberId(null);
    const { data } = await supabase
      .from("coach_notes")
      .select("id, content, created_at")
      .eq("member_id", memberId)
      .order("created_at", { ascending: false })
      .limit(10);
    setMemberNotes((prev) => ({ ...prev, [memberId]: data || [] }));
  };

  if (loading || clientLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isCoachingClient) {
    return (
      <div className="space-y-4 animate-fade-in py-6">
        <div
          className="glass-card p-6 text-center space-y-3"
          style={{ borderColor: "hsl(43 74% 55% / 0.4)" }}
        >
          <div
            className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
            style={{ background: "hsl(43 74% 55% / 0.14)" }}
          >
            <Lock className="w-5 h-5" style={{ color: "hsl(43 74% 60%)" }} />
          </div>
          <h1 className="text-lg font-bold">Espace réservé aux clients coaching Prime Lab</h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Cet espace est le poste de pilotage de ton coach. Il s'active dès que tu
            rejoins le coaching Prime Lab.
          </p>
        </div>

        <div className="glass-card p-5 space-y-3">
          <h2 className="text-sm font-semibold">Ce que débloque l'accès</h2>
          {[
            "Pilotage personnalisé de ton plan nutrition et entraînement",
            "Module Cycle féminin complet",
            "Suivi coach en temps réel (messages écrits et vocaux)",
          ].map((t) => (
            <div key={t} className="flex items-start gap-2.5">
              <Shield className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "hsl(43 74% 60%)" }} />
              <p className="text-xs leading-relaxed">{t}</p>
            </div>
          ))}
          <button
            onClick={() => navigate("/coaching")}
            className="w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 press-tap"
            style={{
              background: "hsl(43 74% 55% / 0.15)",
              border: "1px solid hsl(43 74% 55% / 0.45)",
              color: "hsl(43 74% 65%)",
            }}
          >
            Devenir client coaching <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Espace Coach
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          {members.length} membre{members.length > 1 ? "s" : ""}
        </p>
      </div>

      {isAdmin && (
        <div className="glass-card p-4 space-y-3 border-l-2 border-primary/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-semibold">Aperçu admin · privé</h2>
            </div>
            <button
              onClick={() => setShowPreview((v) => !v)}
              className="text-xs text-primary flex items-center gap-1 hover:underline"
            >
              {showPreview ? (
                <span className="flex items-center gap-1">
                  <EyeOff className="w-3 h-3" />
                  Masquer
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  Afficher
                </span>
              )}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Visible uniquement par toi pour peaufiner les modules. Aucune donnée utilisatrice n'est affichée ici.
          </p>

          {showPreview && (
            <div className="space-y-5 pt-2">
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Heart className="w-3 h-3" /> Module Cycle féminin
                </p>
                <CycleModule preview />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Mode anti-craquage
                </p>
                <CraquageMode />
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3">
        {members.map((member) => {
          const isExpanded = expandedMember === member.id;
          const checks = memberChecks[member.id] || [];
          const notes = memberNotes[member.id] || [];
          const meals = memberMeals[member.id] || [];

          return (
            <div key={member.id} className="glass-card overflow-hidden">
              <button
                onClick={() => toggleMember(member.id)}
                className="w-full p-4 flex items-center justify-between text-left"
              >
                <div>
                  <p className="font-medium text-sm">
                    {member.first_name} {member.last_name || ""}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {member.goal || "Pas d'objectif défini"}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-4 border-t border-border/50 pt-4">
                  {/* Recent checks */}
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                      Derniers checks
                    </h3>
                    {checks.length === 0 ? (
                      <p className="text-xs text-muted-foreground">Aucun check enregistré</p>
                    ) : (
                      <div className="space-y-2">
                        {checks.map((c) => (
                          <div key={c.id} className="bg-secondary/50 rounded-lg p-3 grid grid-cols-5 gap-2 text-center">
                            <div>
                              <p className="text-[10px] text-muted-foreground">Date</p>
                              <p className="text-xs font-medium">{new Date(c.check_date).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-muted-foreground">Énergie</p>
                              <p className="text-xs font-medium">{c.energy ?? "–"}/10</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-muted-foreground">Sommeil</p>
                              <p className="text-xs font-medium">{c.sleep_hours ?? "–"}h</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-muted-foreground">Humeur</p>
                              <p className="text-xs font-medium">{c.mood ?? "–"}/10</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-muted-foreground">Sport</p>
                              <p className="text-xs font-medium">{c.training ? "✓" : "✗"}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Meals */}
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                      <UtensilsCrossed className="w-3 h-3" />
                      Derniers repas
                    </h3>
                    {meals.length === 0 ? (
                      <p className="text-xs text-muted-foreground">Aucun repas enregistré</p>
                    ) : (
                      <div className="space-y-2">
                        {meals.map((m) => (
                          <div key={m.id} className="bg-secondary/50 rounded-lg p-3">
                            <div className="flex justify-between items-center">
                              <p className="text-xs font-medium">{m.name}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {new Date(m.meal_date).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}
                              </p>
                            </div>
                            <div className="flex gap-3 mt-1.5">
                              <span className="text-[10px] font-semibold">{m.total_calories} kcal</span>
                              <span className="text-[10px] text-muted-foreground">{m.total_proteins}g P</span>
                              <span className="text-[10px] text-muted-foreground">{m.total_carbs}g G</span>
                              <span className="text-[10px] text-muted-foreground">{m.total_fats}g L</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Coach notes */}
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      Notes coach
                    </h3>
                    {notes.length > 0 && (
                      <div className="space-y-2 mb-3">
                        {notes.map((n) => (
                          <div key={n.id} className="bg-secondary/50 rounded-lg p-3">
                            <p className="text-xs">{n.content}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {new Date(n.created_at).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {noteMemberId === member.id ? (
                      <div className="space-y-2">
                        <Textarea
                          placeholder="Ajouter une note pour ce membre..."
                          value={newNote}
                          onChange={(e) => setNewNote(e.target.value)}
                          className="min-h-[60px] text-sm"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => addNote(member.id)} disabled={!newNote.trim()}>
                            <Send className="w-3 h-3 mr-1" />
                            Envoyer
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => { setNoteMemberId(null); setNewNote(""); }}>
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setNoteMemberId(member.id)}>
                        Ajouter une note
                      </Button>
                    )}
                  </div>

                  {/* Nudge (voice + quick text) */}
                  <div>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Mic className="w-3 h-3" />
                      Nudge de discipline
                    </h3>
                    <VoiceRecorder memberId={member.id} onSent={() => toggleMember(member.id)} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CoachAdmin;
