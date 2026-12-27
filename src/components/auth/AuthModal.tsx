import { useState, FormEvent } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { Mail, Lock, Loader2, LogOut, User as UserIcon } from "lucide-react";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AuthModal = ({ open, onOpenChange }: AuthModalProps) => {
  const { user, signUp, signIn, signOut } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = mode === "signup" ? await signUp(email, password) : await signIn(email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (mode === "signup") {
      setMode("signin");
      setError("Cuenta creada. Ya puedes iniciar sesión.");
      return;
    }
    onOpenChange(false);
  };

  const handleLogout = async () => {
    await signOut();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] glass border-none">
        {user ? (
          <div className="py-6 space-y-5 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto">
              <UserIcon size={28} className="text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl">Hola, ya estás dentro</DialogTitle>
              <DialogDescription className="mt-1">{user.email}</DialogDescription>
            </div>
            <p className="text-sm text-muted-foreground">
              Tus favoritos se guardan en tu cuenta y estarán contigo en cualquier dispositivo.
            </p>
            <Button variant="outline" className="w-full rounded-xl" onClick={handleLogout}>
              <LogOut size={16} className="mr-2" /> Cerrar sesión
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}</DialogTitle>
              <DialogDescription>
                {mode === "signin"
                  ? "Entra para tener tus favoritos en todos tus dispositivos."
                  : "Regístrate con tu correo para guardar tus favoritos."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="auth-email">Correo</Label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="pl-9 bg-background/50"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="auth-password">Contraseña</Label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="pl-9 bg-background/50"
                  />
                </div>
              </div>
              {error && (
                <p className={`text-sm rounded-lg p-2.5 ${error.includes("Ya puedes") ? "text-green-500 bg-green-500/10" : "text-red-500 bg-red-500/10"}`}>
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full neon-glow rounded-xl" disabled={loading}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : mode === "signin" ? "Iniciar sesión" : "Crear cuenta"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                {mode === "signin" ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
                <button
                  type="button"
                  onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }}
                  className="text-primary hover:underline"
                >
                  {mode === "signin" ? "Regístrate" : "Inicia sesión"}
                </button>
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
