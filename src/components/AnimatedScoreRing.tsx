import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useState } from "react";

type Props = {
  score: number | null;
  size?: number;
  label?: string;
};

const AnimatedScoreRing = ({ score, size = 96, label = "/ 100" }: Props) => {
  const target = score ?? 0;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;

  const progress = useMotionValue(0);
  const dashOffset = useTransform(progress, (v) => circ - (v / 100) * circ);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(progress, target, {
      duration: 1.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return controls.stop;
  }, [target, progress]);

  const glow = target >= 80;
  const empty = score === null;

  return (
    <div
      className={`relative flex items-center justify-center rounded-full ${glow ? "ring-glow-strong" : ""}`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={empty ? "hsl(var(--muted-foreground) / 0.25)" : "hsl(var(--primary) / 0.18)"}
          strokeWidth={stroke}
          fill="none"
        />
        {!empty && (
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--primary))"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circ}
          style={{ strokeDashoffset: dashOffset }}
        />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`text-2xl font-bold tabular-nums ${empty ? "text-muted-foreground/60" : "gradient-text"}`}
        >
          {empty ? "--" : display}
        </span>
        <span className="text-[9px] text-muted-foreground">{label}</span>
      </div>
    </div>
  );
};

export default AnimatedScoreRing;