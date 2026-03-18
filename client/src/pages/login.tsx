import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LogIn, UserPlus, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    username: "",
    password: "",
    displayName: "",
    email: "",
  });

  const loginMutation = useMutation({
    mutationFn: async () => {
      const endpoint = isRegister ? "/api/register" : "/api/login";
      const res = await apiRequest("POST", endpoint, form);
      return res.json();
    },
    onSuccess: (user) => {
      login(user);
      toast({
        title: isRegister ? "Konto opprettet" : "Logget inn",
        description: `Velkommen${user.displayName ? ", " + user.displayName : ""}!`,
      });
      navigate("/profile");
    },
    onError: (err: Error) => {
      toast({
        title: "Feil",
        description: err.message || "Noe gikk galt",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-2">
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            aria-label="Rialto logo"
            className="text-primary"
          >
            <rect x="4" y="4" width="40" height="40" rx="10" stroke="currentColor" strokeWidth="2.5" />
            <path d="M16 34V14h8c3.3 0 6 2.7 6 6s-2.7 6-6 6h-2l8 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Rialto
          </h1>
        </div>

        <Card className="border-border/60 shadow-md">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-lg font-semibold" data-testid="text-page-title">
              {isRegister ? "Opprett konto" : "Logg inn"}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {isRegister
                ? "Fyll ut skjemaet for å opprette en ny konto"
                : "Skriv inn brukernavn og passord for å logge inn"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Brukernavn</Label>
                <Input
                  id="username"
                  data-testid="input-username"
                  placeholder="ditt_brukernavn"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  autoComplete="username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Passord</Label>
                <div className="relative">
                  <Input
                    id="password"
                    data-testid="input-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    autoComplete={isRegister ? "new-password" : "current-password"}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {isRegister && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Visningsnavn (valgfritt)</Label>
                    <Input
                      id="displayName"
                      data-testid="input-display-name"
                      placeholder="Ole Nordmann"
                      value={form.displayName}
                      onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                      autoComplete="name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">E-post (valgfritt)</Label>
                    <Input
                      id="email"
                      data-testid="input-email"
                      type="email"
                      placeholder="ole@example.no"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      autoComplete="email"
                    />
                  </div>
                </>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loginMutation.isPending}
                data-testid="button-submit"
              >
                {loginMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    {isRegister ? "Oppretter..." : "Logger inn..."}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {isRegister ? <UserPlus size={16} /> : <LogIn size={16} />}
                    {isRegister ? "Opprett konto" : "Logg inn"}
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <button
                type="button"
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
                onClick={() => setIsRegister(!isRegister)}
                data-testid="button-toggle-mode"
              >
                {isRegister
                  ? "Har du allerede en konto? Logg inn"
                  : "Ingen konto? Opprett en"}
              </button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          <a
            href="https://www.perplexity.ai/computer"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Created with Perplexity Computer
          </a>
        </p>
      </div>
    </div>
  );
}
