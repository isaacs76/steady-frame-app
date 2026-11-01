import { Link } from "react-router-dom";
import { ArrowLeft, Shield } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function SosShell({ children, back = "/dashboard" }: { children: React.ReactNode; back?: string }) {
  const reduced = useReducedMotion();
  return <div className="min-h-screen bg-background text-foreground pb-8 pt-[max(1rem,env(safe-area-inset-top))]">
    <header className="mx-auto flex max-w-lg items-center justify-between px-5 pb-8">
      <Button variant="ghost" size="icon" asChild><Link to={back} aria-label="Retour"><ArrowLeft /></Link></Button>
      <Link to="/sos" className="flex items-center gap-2 text-sm font-semibold"><Shield className="h-4 w-4 text-primary" /> KAIROS <span className="text-muted-foreground">/ SOS</span></Link>
      <span className="w-10" />
    </header>
    <motion.main initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .24 }} className="mx-auto max-w-lg px-5">{children}</motion.main>
  </div>;
}

export function SosLoading() {
  return <div role="status" className="flex justify-center py-16"><span className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /><span className="sr-only">Chargement</span></div>;
}
export function SosError({ retry }: { retry?: () => void }) {
  return <div role="alert" className="space-y-4 py-10 text-center"><p>Impossible de charger ce contenu pour le moment.</p>{retry && <Button variant="outline" onClick={retry}>Réessayer</Button>}</div>;
}