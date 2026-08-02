import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Utensils, CheckSquare, User, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AnimatePresence, motion } from "framer-motion";

const navItems = [
  { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/check", icon: CheckSquare, label: "Check" },
  { path: "/nutrition", icon: Utensils, label: "Nutrition" },
  { path: "/profil", icon: User, label: "Profil" },
];

const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isCoach, setIsCoach] = useState(false);

  useEffect(() => {
    if (!user) return;
    const check = async () => {
      const { data: coach } = await supabase.rpc("has_role", { _user_id: user.id, _role: "coach" });
      const { data: admin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      setIsCoach(coach === true || admin === true);
    };
    check();
  }, [user]);

  const allNavItems = isCoach
    ? [...navItems, { path: "/coach", icon: Shield, label: "Coach" }]
    : navItems;

  const activeIndex = allNavItems.findIndex((i) => i.path === location.pathname);
  const prevIndex =
    ((typeof window !== "undefined" && (window as any).__kairos_prevNav) as number | undefined) ?? activeIndex;
  const direction = activeIndex >= 0 && activeIndex >= prevIndex ? 1 : -1;
  if (typeof window !== "undefined" && activeIndex >= 0) {
    (window as any).__kairos_prevNav = activeIndex;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header
        className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border/50 px-5 py-3 flex items-center justify-between"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
      >
        <span className="text-base font-semibold tracking-tight gradient-text">KAIROS</span>
      </header>

      <main
        className="flex-1 px-4 sm:px-6 py-5 max-w-2xl mx-auto w-full overflow-x-hidden"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 5rem)' }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: direction * 16, scale: 0.995 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction * -16, scale: 0.995 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-xl border-t border-border/50"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-center justify-around max-w-lg mx-auto py-2">
          {allNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`relative flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-lg transition-colors press-tap ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <motion.div
                  animate={
                    isActive
                      ? { scale: [1, 1.25, 0.95, 1.08, 1], y: [0, -2, 0] }
                      : { scale: 1, y: 0 }
                  }
                  transition={{ duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
                >
                  <item.icon className="w-5 h-5" />
                </motion.div>
                <span className="text-[10px] font-medium">{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-dot"
                    className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default AppLayout;
