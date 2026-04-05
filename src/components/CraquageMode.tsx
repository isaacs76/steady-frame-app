import { useState } from "react";
import { AlertTriangle, Droplets, Zap, Target, X } from "lucide-react";
import { getCraquageResponse } from "@/data/craquageMessages";

const CraquageMode = () => {
  const [open, setOpen] = useState(false);
  const [response, setResponse] = useState(getCraquageResponse());

  const handleOpen = () => {
    setResponse(getCraquageResponse());
    setOpen(true);
  };

  if (!open) {
    return (
      <button
        onClick={handleOpen}
        className="w-full glass-card p-4 text-left hover:border-destructive/30 transition-all border-destructive/10"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <p className="text-sm font-semibold">Je vais craquer</p>
            <p className="text-[10px] text-muted-foreground">Besoin d'aide pour résister ?</p>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-destructive" />
          Mode anti-craquage
        </h2>
        <button onClick={() => setOpen(false)} className="p-1 rounded-lg hover:bg-secondary">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="glass-card p-4 border-l-2 border-primary/50 space-y-1">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
          <Zap className="w-3 h-3" /> Message
        </p>
        <p className="text-sm font-medium">{response.message}</p>
      </div>

      <div className="glass-card p-4 border-l-2 border-primary/50 space-y-1">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
          <Droplets className="w-3 h-3" /> Action immédiate
        </p>
        <p className="text-sm font-medium text-primary">{response.action}</p>
      </div>

      <div className="glass-card p-4 border-l-2 border-primary/50 space-y-1">
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
          <Target className="w-3 h-3" /> Refocus
        </p>
        <p className="text-sm font-medium">{response.refocus}</p>
      </div>

      <button
        onClick={() => setOpen(false)}
        className="w-full py-3 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
      >
        ✅ Je tiens bon
      </button>
    </div>
  );
};

export default CraquageMode;
