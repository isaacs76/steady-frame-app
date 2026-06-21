import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, Mic, MessageCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

type Nudge = {
  id: string;
  kind: string;
  content: string;
  audio_url: string | null;
  created_at: string;
  read_at: string | null;
};

const CoachNudgeCard = () => {
  const { user } = useAuth();
  const [nudge, setNudge] = useState<Nudge | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("coach_notes")
        .select("id, kind, content, audio_url, created_at, read_at")
        .eq("member_id", user.id)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) {
        setNudge(data as Nudge);
        if (data.audio_url) {
          const { data: signed } = await supabase.storage
            .from("coach-nudges")
            .createSignedUrl(data.audio_url, 3600);
          setAudioUrl(signed?.signedUrl || null);
        }
      }
    })();
  }, [user]);

  const markRead = async () => {
    if (!nudge || nudge.read_at) return;
    await supabase.from("coach_notes").update({ read_at: new Date().toISOString() }).eq("id", nudge.id);
  };

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
      markRead();
    }
  };

  if (!nudge) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="glass-card p-4 relative overflow-hidden premium-shadow"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-transparent pointer-events-none" />
        <div className="flex items-start gap-3 relative">
          <div className="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
            {nudge.kind === "voice" ? (
              <Mic className="w-4 h-4 text-primary" />
            ) : (
              <MessageCircle className="w-4 h-4 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-[10px] uppercase tracking-wider font-semibold text-primary">
                Message de ton coach
              </p>
              {!nudge.read_at && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              )}
            </div>
            {nudge.kind === "voice" && audioUrl ? (
              <div className="flex items-center gap-3 mt-2">
                <button
                  onClick={toggle}
                  className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition"
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div className="flex-1 flex items-center gap-0.5 h-6">
                  {Array.from({ length: 22 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="flex-1 bg-primary/40 rounded-full"
                      animate={
                        playing
                          ? { height: ["20%", `${30 + Math.random() * 70}%`, "20%"] }
                          : { height: "30%" }
                      }
                      transition={{
                        duration: 0.7,
                        repeat: playing ? Infinity : 0,
                        delay: i * 0.04,
                      }}
                    />
                  ))}
                </div>
                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onEnded={() => setPlaying(false)}
                  className="hidden"
                />
              </div>
            ) : (
              <p className="text-sm font-medium leading-relaxed mt-1">{nudge.content}</p>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CoachNudgeCard;