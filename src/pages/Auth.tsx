import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";

type Mode = "login" | "signup" | "forgot";

const Auth = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      navigate("/dashboard");
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim()) {
      toast.error("Le prénom est requis");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName.trim() },
        emailRedirectTo: window.location.origin,
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Vérifie ton email pour confirmer ton inscription");
      setMode("login");
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Email de réinitialisation envoyé");
      setMode("login");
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
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
