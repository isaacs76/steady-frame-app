import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";

type Mode = "login" | "signup" | "forgot";

const ADMIN_EMAIL = "aboubakarisangol@outlook.fr";

const isNetworkError = (err: unknown) => {
  const msg = (err as any)?.message?.toLowerCase?.() ?? "";
  return (
    msg.includes("load failed") ||
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed")
  );
};

const friendlyError = (err: unknown) => {
  if (isNetworkError(err)) {
    return "Connexion au serveur impossible. Vérifie ta connexion ou réessaie dans quelques secondes.";
  }
  return (err as any)?.message ?? "Une erreur est survenue. Réessaie.";
};

// Retry a network call with exponential backoff for transient fetch failures
async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!isNetworkError(err) || i === retries) throw err;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw lastErr;
}

const Auth = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState(() => localStorage.getItem("kairos_remember_email") ?? "");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem("kairos_remember_email"));

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (rememberMe) {
        localStorage.setItem("kairos_remember_email", normalizedEmail);
      } else {
        localStorage.removeItem("kairos_remember_email");
      }
      // Clean up legacy bypass flag if present
      localStorage.removeItem("kairos_admin_bypass");

      // Admin email: private access is prepared by the backend, then the session stays standard.
      if (normalizedEmail === ADMIN_EMAIL) {
        const { error: fnErr } = await supabase.functions.invoke("admin-quick-login", {
          body: { email: normalizedEmail },
        });
        if (fnErr) {
          toast.error("Le backend est en pause ou indisponible. Réactive Lovable Cloud puis réessaie.");
          setLoading(false);
          return;
        }
      }

      if (!password && normalizedEmail === ADMIN_EMAIL) {
        const { error } = await withRetry(() =>
          supabase.auth.signInWithOtp({
            email: normalizedEmail,
            options: { emailRedirectTo: `${window.location.origin}/dashboard` },
          })
        );
        if (error) toast.error(error.message);
        else toast.success("Lien de connexion envoyé par email");
        return;
      }

      const { error } = await withRetry(() =>
        supabase.auth.signInWithPassword({ email: normalizedEmail, password })
      );
      if (error) {
        toast.error(error.message);
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      toast.error("Le prénom est requis");
      return;
    }
    setLoading(true);
    try {
      const { error } = await withRetry(() =>
        supabase.auth.signUp({
          email,
          password,
          options: {
            data: { first_name: firstName.trim() },
            emailRedirectTo: window.location.origin,
          },
        })
      );
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Vérifie ton email pour confirmer ton inscription");
        setMode("login");
      }
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await withRetry(() =>
        supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
      );
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Email de réinitialisation envoyé");
        setMode("login");
      }
    } catch (err) {
      toast.error(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center gap-3 px-6 py-5">
        <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-lg font-semibold gradient-text">KAIROS</span>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 max-w-sm mx-auto w-full">
        <h1 className="text-2xl font-bold mb-1">
          {mode === "login" && "Connexion"}
          {mode === "signup" && "Créer un compte"}
          {mode === "forgot" && "Mot de passe oublié"}
        </h1>
        <p className="text-muted-foreground text-sm mb-8">
          {mode === "login" && "Reprends le contrôle"}
          {mode === "signup" && "Commence ton parcours"}
          {mode === "forgot" && "Réinitialise ton accès"}
        </p>

        <form
          onSubmit={mode === "login" ? handleLogin : mode === "signup" ? handleSignup : handleForgot}
          className="w-full space-y-4"
        >
          {mode === "signup" && (
            <Input
              placeholder="Prénom"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              autoComplete="given-name"
            />
          )}
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          {mode !== "forgot" && (
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder={
                  mode === "login" && email.trim().toLowerCase() === ADMIN_EMAIL
                    ? "Optionnel pour l'admin"
                    : "Mot de passe"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={!(mode === "login" && email.trim().toLowerCase() === ADMIN_EMAIL)}
                minLength={6}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading
              ? "..."
              : mode === "login"
              ? "Se connecter"
              : mode === "signup"
              ? "Créer mon compte"
              : "Envoyer le lien"}
          </Button>
        </form>

        {mode === "login" && (
          <label className="mt-4 flex items-center gap-2 text-sm text-muted-foreground cursor-pointer self-start">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            Se souvenir de moi
          </label>
        )}

        <div className="mt-6 space-y-2 text-center text-sm">
          {mode === "login" && (
            <>
              <button onClick={() => setMode("forgot")} className="text-muted-foreground hover:text-foreground block mx-auto">
                Mot de passe oublié ?
              </button>
              <p className="text-muted-foreground">
                Pas encore de compte ?{" "}
                <button onClick={() => setMode("signup")} className="text-primary hover:underline">
                  S'inscrire
                </button>
              </p>
            </>
          )}
          {(mode === "signup" || mode === "forgot") && (
            <p className="text-muted-foreground">
              <button onClick={() => setMode("login")} className="text-primary hover:underline">
                Retour à la connexion
              </button>
            </p>
          )}
        </div>
      </main>
    </div>
  );
};

export default Auth;
