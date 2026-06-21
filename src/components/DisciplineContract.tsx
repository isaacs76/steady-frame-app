import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Flame, Shield, Calendar, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { mindsetQuotes } from "@/data/mindsetQuotes";

const disciplineQuotes = mindsetQuotes
  .filter((q) => q.category === "discipline")
  .map((q) => q.quote);

const getDisciplineQuote = () => {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return disciplineQuotes[dayOfYear % disciplineQuotes.length];
};

type CheckDay = { check_date: string };

const DisciplineContract = () => {
  const { user } = useAuth();
  const [streak, setStreak] = useState(0);
  const [jokersUsed, setJokersUsed] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [checkedDates, setCheckedDates] = useState<Set<string>>(new Set());
  const [calendarDays, setCalendarDays] = useState<Date[]>([]);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .split("T")[0];

      // Get all checks for streak + current month for jokers
      const { data: allChecks } = await supabase
        .from("daily_checks")
        .select("check_date")
        .eq("user_id", user.id)
        .order("check_date", { ascending: false })
        .limit(365);

      if (!allChecks) return;

      const dates = new Set(allChecks.map((c: CheckDay) => c.check_date));
      setCheckedDates(dates);

      // Calculate streak
      let currentStreak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Count jokers used this month
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const todayDate = now.getDate();
      let monthMissed = 0;

      for (let d = 1; d < todayDate; d++) {
        const dateStr = new Date(now.getFullYear(), now.getMonth(), d)
          .toISOString()
          .split("T")[0];
        if (!dates.has(dateStr)) monthMissed++;
      }
      setJokersUsed(Math.min(monthMissed, 2));

      // Calculate streak going backwards from today
      // Today might not be checked yet, start from yesterday if today not done
      const todayStr = today.toISOString().split("T")[0];
      let checkDate = new Date(today);
      if (!dates.has(todayStr)) {
        // Today not done yet — still count from yesterday
        checkDate.setDate(checkDate.getDate() - 1);
      }

      let jokersAvailable = 2 - Math.min(monthMissed, 2);
      
      // Simple streak: count consecutive days (allowing joker gaps)
      let tempJokers = 2;
      const startDate = new Date(today);
      if (!dates.has(todayStr)) startDate.setDate(startDate.getDate() - 1);
      
      for (let i = 0; i < 365; i++) {
        const d = new Date(startDate);
        d.setDate(d.getDate() - i);
        const ds = d.toISOString().split("T")[0];
        if (dates.has(ds)) {
          currentStreak++;
        } else if (tempJokers > 0) {
          tempJokers--;
          currentStreak++;
        } else {
          break;
        }
      }

      setStreak(currentStreak);

      // Build calendar for current month
      const days: Date[] = [];
      for (let d = 1; d <= daysInMonth; d++) {
        days.push(new Date(now.getFullYear(), now.getMonth(), d));
      }
      setCalendarDays(days);
    };

    load();
  }, [user]);

  const totalJokers = 2;
  const jokersRemaining = totalJokers - jokersUsed;
  const todayStr = new Date().toISOString().split("T")[0];

  const dayNames = ["L", "M", "M", "J", "V", "S", "D"];
  const monthName = new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

  // Get first day offset (Monday = 0)
  const firstDayOffset = calendarDays.length > 0
    ? (calendarDays[0].getDay() + 6) % 7
    : 0;

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Contrat de Discipline</h2>
        <Shield className="w-4 h-4 text-primary" />
      </div>

      {/* Streak + Jokers */}
      <div className="flex items-center gap-5">
        {/* Streak */}
        <div className="flex items-center gap-3">
          <motion.div
            className={`w-12 h-12 rounded-xl flex items-center justify-center relative ${
              streak > 0 ? "bg-primary/15" : "bg-muted"
            }`}
            animate={
              streak > 0
                ? { scale: [1, 1.06, 1], rotate: [-1, 2, -1] }
                : { scale: 1 }
            }
            transition={{ duration: 1.6, repeat: streak > 0 ? Infinity : 0, ease: "easeInOut" }}
          >
            <Flame
              className={`w-6 h-6 ${streak > 0 ? "text-primary flame-glow" : "text-muted-foreground"}`}
            />
            {streak > 0 && (
              <span className="absolute inset-0 rounded-xl animate-pulse-glow pointer-events-none" />
            )}
          </motion.div>
          <div>
            <p className="text-2xl font-bold">{streak}<span className="text-sm font-normal text-muted-foreground ml-1">jours</span></p>
            <p className="text-[10px] text-muted-foreground">Série en cours</p>
          </div>
        </div>

        {/* Jokers */}
        <div className="ml-auto flex flex-col items-end gap-1">
          <p className="text-[10px] text-muted-foreground">Jokers restants</p>
          <div className="flex gap-1.5">
            {Array.from({ length: totalJokers }).map((_, i) => (
              <div
                key={i}
                className={`w-5 h-5 rounded-full border-2 transition-colors ${
                  i < jokersUsed
                    ? "bg-primary/30 border-primary/50"
                    : "border-primary bg-transparent"
                }`}
              >
                {i < jokersUsed && (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Motivation */}
      <p className="text-xs text-muted-foreground italic leading-relaxed border-l-2 border-primary/30 pl-3">
        "{getDisciplineQuote()}"
      </p>

      {/* History toggle */}
      <button
        onClick={() => setShowHistory(!showHistory)}
        className="flex items-center gap-1.5 text-xs text-primary font-medium hover:underline"
      >
        <Calendar className="w-3 h-3" />
        Historique du contrat
        {showHistory ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      {/* Calendar */}
      {showHistory && (
        <div className="space-y-2 pt-1">
          <p className="text-xs text-muted-foreground capitalize">{monthName}</p>
          <div className="grid grid-cols-7 gap-1">
            {dayNames.map((d, i) => (
              <div key={i} className="text-center text-[9px] text-muted-foreground font-medium py-1">
                {d}
              </div>
            ))}
            {Array.from({ length: firstDayOffset }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {calendarDays.map((day) => {
              const ds = day.toISOString().split("T")[0];
              const isChecked = checkedDates.has(ds);
              const isToday = ds === todayStr;
              const isPast = day < new Date(todayStr);

              return (
                <div
                  key={ds}
                  className={`w-full aspect-square rounded-md flex items-center justify-center text-[10px] font-medium transition-colors ${
                    isChecked
                      ? "bg-primary/20 text-primary"
                      : isToday
                        ? "border border-primary/40 text-foreground"
                        : isPast
                          ? "text-muted-foreground/40"
                          : "text-muted-foreground/20"
                  }`}
                >
                  {day.getDate()}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DisciplineContract;
