import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Users, FileText, ChevronDown, ChevronUp, Send, Shield } from "lucide-react";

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

const CoachAdmin = () => {
  const { user } = useAuth();
  const [isCoach, setIsCoach] = useState<boolean | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [expandedMember, setExpandedMember] = useState<string | null>(null);
  const [memberChecks, setMemberChecks] = useState<Record<string, DailyCheck[]>>({});
  const [memberNotes, setMemberNotes] = useState<Record<string, CoachNote[]>>({});
  const [newNote, setNewNote] = useState("");
  const [noteMemberId, setNoteMemberId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    checkRole();
  }, [user]);

  const checkRole = async () => {
    const { data } = await supabase.rpc("has_role", { _user_id: user!.id, _role: "coach" });
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user!.id, _role: "admin" });
    setIsCoach(data === true || isAdmin === true);
    if (data || isAdmin) {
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

    // Load checks and notes in parallel
    const [checksRes, notesRes] = await Promise.all([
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
    ]);

    setMemberChecks((prev) => ({ ...prev, [memberId]: checksRes.data || [] }));
    setMemberNotes((prev) => ({ ...prev, [memberId]: notesRes.data || [] }));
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
    // Refresh notes
    const { data } = await supabase
      .from("coach_notes")
      .select("id, content, created_at")
      .eq("member_id", memberId)
      .order("created_at", { ascending: false })
      .limit(10);
    setMemberNotes((prev) => ({ ...prev, [memberId]: data || [] }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isCoach) {
    return (
      <div className="text-center py-20 space-y-3">
        <Shield className="w-10 h-10 text-muted-foreground mx-auto" />
        <p className="text-muted-foreground text-sm">Accès réservé aux coachs et administrateurs.</p>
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

      <div className="space-y-3">
        {members.map((member) => {
          const isExpanded = expandedMember === member.id;
          const checks = memberChecks[member.id] || [];
          const notes = memberNotes[member.id] || [];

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
