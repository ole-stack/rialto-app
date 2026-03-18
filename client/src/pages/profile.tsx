import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { LogOut, Save, User, Mail, FileText, Pencil } from "lucide-react";

export default function ProfilePage() {
  const [, navigate] = useLocation();
  const { user, logout, updateUser } = useAuth();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    displayName: user?.displayName || "",
    email: user?.email || "",
    bio: user?.bio || "",
  });

  if (!user) {
    navigate("/");
    return null;
  }

  const initials = (user.displayName || user.username)
    .split(" ")
    .map((s) => s[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/users/${user.id}`, form);
      return res.json();
    },
    onSuccess: (updated) => {
      updateUser(updated);
      setIsEditing(false);
      toast({
        title: "Profil oppdatert",
        description: "Endringene dine er lagret.",
      });
    },
    onError: () => {
      toast({
        title: "Feil",
        description: "Kunne ikke lagre endringene.",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="border-b border-border/60 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg
              width="28"
              height="28"
              viewBox="0 0 48 48"
              fill="none"
              aria-label="Rialto logo"
              className="text-primary"
            >
              <rect x="4" y="4" width="40" height="40" rx="10" stroke="currentColor" strokeWidth="2.5" />
              <path d="M16 34V14h8c3.3 0 6 2.7 6 6s-2.7 6-6 6h-2l8 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
            <span className="font-semibold text-sm text-foreground">Rialto</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            data-testid="button-logout"
            className="text-muted-foreground hover:text-foreground"
          >
            <LogOut size={16} className="mr-1.5" />
            Logg ut
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        {/* Profile header card */}
        <Card className="border-border/60 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16 border-2 border-primary/20" data-testid="img-avatar">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold text-foreground truncate" data-testid="text-display-name">
                  {user.displayName || user.username}
                </h2>
                <p className="text-sm text-muted-foreground" data-testid="text-username">
                  @{user.username}
                </p>
                {user.email && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5" data-testid="text-email">
                    <Mail size={12} />
                    {user.email}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
                data-testid="button-edit-profile"
              >
                <Pencil size={14} className="mr-1.5" />
                {isEditing ? "Avbryt" : "Rediger"}
              </Button>
            </div>

            {user.bio && !isEditing && (
              <p className="mt-4 text-sm text-foreground/80 leading-relaxed" data-testid="text-bio">
                {user.bio}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Edit form */}
        {isEditing && (
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <User size={16} />
                Rediger profil
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-displayName">Visningsnavn</Label>
                <Input
                  id="edit-displayName"
                  data-testid="input-edit-display-name"
                  value={form.displayName}
                  onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                  placeholder="Ditt navn"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-email">E-post</Label>
                <Input
                  id="edit-email"
                  data-testid="input-edit-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="din@epost.no"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-bio">Bio</Label>
                <Textarea
                  id="edit-bio"
                  data-testid="input-edit-bio"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Skriv litt om deg selv..."
                  rows={3}
                  className="resize-none"
                />
              </div>

              <Button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending}
                data-testid="button-save-profile"
                className="w-full"
              >
                {saveMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Lagrer...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Save size={16} />
                    Lagre endringer
                  </span>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Stats preview (sketch) */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FileText size={16} />
              Oversikt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="space-y-1">
                <p className="text-2xl font-bold text-primary" data-testid="text-stat-projects">0</p>
                <p className="text-xs text-muted-foreground">Prosjekter</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-primary" data-testid="text-stat-tasks">0</p>
                <p className="text-xs text-muted-foreground">Oppgaver</p>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-primary" data-testid="text-stat-days">1</p>
                <p className="text-xs text-muted-foreground">Dager aktiv</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Separator />

        <p className="text-center text-xs text-muted-foreground pb-4">
          <a
            href="https://www.perplexity.ai/computer"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Created with Perplexity Computer
          </a>
        </p>
      </main>
    </div>
  );
}
