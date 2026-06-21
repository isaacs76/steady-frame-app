import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Mic, Square, Send, Trash2, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const MAX_SECONDS = 30;

type Props = {
  memberId: string;
  onSent?: () => void;
};

const VoiceRecorder = ({ memberId, onSent }: Props) => {
  const { user } = useAuth();
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [textNudge, setTextNudge] = useState("");
  const [sending, setSending] = useState(false);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      mediaRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => chunksRef.current.push(e.data);
      rec.onstop = () => {
        const b = new Blob(chunksRef.current, { type: "audio/webm" });
        setBlob(b);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRef.current = rec;
      rec.start();
      setRecording(true);
      setElapsed(0);
      intervalRef.current = window.setInterval(() => {
        setElapsed((e) => {
          if (e + 1 >= MAX_SECONDS) {
            stop();
            return MAX_SECONDS;
          }
          return e + 1;
        });
      }, 1000);
    } catch {
      toast.error("Micro indisponible");
    }
  };

  const stop = () => {
    if (mediaRef.current && mediaRef.current.state !== "inactive") {
      mediaRef.current.stop();
    }
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    setRecording(false);
  };

  const reset = () => {
    setBlob(null);
    setElapsed(0);
  };

  const sendVoice = async () => {
    if (!blob || !user) return;
    setSending(true);
    try {
      const path = `${memberId}/${Date.now()}.webm`;
      const { error: upErr } = await supabase.storage
        .from("coach-nudges")
        .upload(path, blob, { contentType: "audio/webm" });
      if (upErr) throw upErr;
      const { error } = await supabase.from("coach_notes").insert({
        coach_id: user.id,
        member_id: memberId,
        kind: "voice",
        content: `Note vocale (${elapsed}s)`,
        audio_url: path,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      if (error) throw error;
      toast.success("Nudge vocal envoyé");
      reset();
      onSent?.();
    } catch {
      toast.error("Échec de l'envoi");
    } finally {
      setSending(false);
    }
  };

  const sendText = async () => {
    if (!textNudge.trim() || !user) return;
    setSending(true);
    try {
      const { error } = await supabase.from("coach_notes").insert({
        coach_id: user.id,
        member_id: memberId,
        kind: "text",
        content: textNudge.trim().slice(0, 140),
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      if (error) throw error;
      toast.success("Nudge envoyé");
      setTextNudge("");
      onSent?.();
    } catch {
      toast.error("Échec de l'envoi");
    } finally {
      setSending(false);
    }
  };

  const pct = (elapsed / MAX_SECONDS) * 100;

  return (
    <div className="glass-card p-3 space-y-3 border border-primary/20">
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-primary font-semibold">
        <Mic className="w-3 h-3" /> Nudge de discipline · 24h
      </div>

      {/* Voice */}
      <div className="flex items-center gap-3">
        <div className="relative w-14 h-14 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="24" stroke="hsl(var(--primary) / 0.2)" strokeWidth="3" fill="none" />
            <motion.circle
              cx="28"
              cy="28"
              r="24"
              stroke="hsl(var(--primary))"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 24}
              animate={{ strokeDashoffset: 2 * Math.PI * 24 * (1 - pct / 100) }}
              transition={{ duration: 0.5 }}
            />
          </svg>
          <button
            onClick={recording ? stop : blob ? reset : start}
            className={`absolute inset-1.5 rounded-full flex items-center justify-center transition-colors ${
              recording ? "bg-destructive text-destructive-foreground animate-pulse" : "bg-primary text-primary-foreground"
            }`}
          >
            {recording ? <Square className="w-5 h-5" /> : blob ? <Trash2 className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>
        <div className="flex-1">
          <p className="text-xs font-medium tabular-nums">
            {elapsed}s <span className="text-muted-foreground">/ {MAX_SECONDS}s</span>
          </p>
          <p className="text-[10px] text-muted-foreground">
            {recording ? "Enregistrement..." : blob ? "Prêt à envoyer" : "Tape pour enregistrer"}
          </p>
        </div>
        {blob && (
          <button
            onClick={sendVoice}
            disabled={sending}
            className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium flex items-center gap-1 disabled:opacity-50"
          >
            <Send className="w-3 h-3" /> Envoyer
          </button>
        )}
      </div>

      {/* Text */}
      <div className="flex gap-2">
        <div className="flex-1 flex items-center gap-2 bg-secondary/40 rounded-lg px-2.5">
          <MessageCircle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <input
            value={textNudge}
            onChange={(e) => setTextNudge(e.target.value.slice(0, 140))}
            placeholder="Message court (140 car)"
            className="flex-1 bg-transparent text-xs py-2 outline-none placeholder:text-muted-foreground/60"
          />
          <span className="text-[9px] text-muted-foreground tabular-nums">{textNudge.length}</span>
        </div>
        <button
          onClick={sendText}
          disabled={!textNudge.trim() || sending}
          className="px-3 rounded-lg bg-primary/15 text-primary text-xs font-medium disabled:opacity-40"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default VoiceRecorder;