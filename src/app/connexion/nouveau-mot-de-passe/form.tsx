"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, LockKeyhole } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseEnabled } from "@/lib/supabase/config";

type Etat = "verif" | "pret" | "invalide" | "fait";

/**
 * Choix d'un nouveau mot de passe, après le lien « Mot de passe oublié »
 * reçu par email. Le lien ouvre /auth/callback qui pose la session de
 * récupération puis redirige ici : il suffit d'appeler updateUser.
 */
export function NouveauMotDePasseForm() {
  const [etat, setEtat] = useState<Etat>(() =>
    isSupabaseEnabled() ? "verif" : "invalide"
  );
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isSupabaseEnabled()) return;
    const sb = createClient();
    sb.auth.getSession().then(({ data: { session } }) => {
      setEtat(session ? "pret" : "invalide");
    });
  }, []);

  async function valider(e: React.FormEvent) {
    e.preventDefault();
    if (busy || pass.length < 6) return;
    setBusy(true);
    setError("");
    try {
      const sb = createClient();
      const { error } = await sb.auth.updateUser({ password: pass });
      if (error) {
        setError(
          error.message.toLowerCase().includes("different")
            ? "Le nouveau mot de passe doit être différent de l'ancien."
            : "Le changement a échoué. Réessayez, ou refaites « Mot de passe oublié »."
        );
      } else {
        setEtat("fait");
        setTimeout(() => window.location.assign("/espace"), 1500);
      }
    } catch {
      setError("Une erreur réseau est survenue. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-creme min-h-dvh">
      <header className="bg-noir">
        <div className="mx-auto flex h-16 max-w-5xl items-center px-4 sm:px-6">
          <Logo theme="dark" />
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <div className="border-or/20 rounded-2xl border bg-white p-8">
          {etat === "verif" && (
            <div className="py-6 text-center">
              <Loader2 size={32} className="text-or mx-auto animate-spin" />
            </div>
          )}

          {etat === "invalide" && (
            <div className="text-center">
              <h1 className="font-display text-noir text-2xl font-extrabold">
                Lien expiré ou invalide
              </h1>
              <p className="text-gris mt-2 text-sm">
                Refaites «&nbsp;Mot de passe oublié&nbsp;?&nbsp;» depuis la page
                de connexion pour recevoir un nouveau lien.
              </p>
              <Link
                href="/connexion"
                className="bg-noir mt-5 inline-flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-bold text-white"
              >
                Retour à la connexion
              </Link>
            </div>
          )}

          {etat === "pret" && (
            <>
              <h1 className="font-display text-noir flex items-center gap-2 text-2xl font-extrabold">
                <LockKeyhole size={22} className="text-or-d" />
                Nouveau mot de passe
              </h1>
              <p className="text-gris mt-1 text-sm">
                Choisissez le mot de passe de votre compte.
              </p>
              <form onSubmit={valider} className="mt-5 space-y-3">
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="Au moins 6 caractères"
                  autoComplete="new-password"
                  className="border-or/30 bg-white text-noir placeholder:text-gris/50 focus:border-or focus:ring-or/25 h-11 w-full rounded-lg border px-3.5 text-sm outline-none transition-all focus:ring-4"
                />
                {error && (
                  <p className="text-sm font-medium text-red-600">{error}</p>
                )}
                <button
                  type="submit"
                  disabled={busy || pass.length < 6}
                  className="bg-orange hover:bg-orange-d inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-bold text-white transition-colors disabled:opacity-60"
                >
                  {busy && <Loader2 size={18} className="animate-spin" />}
                  Enregistrer le mot de passe
                </button>
              </form>
            </>
          )}

          {etat === "fait" && (
            <div className="text-center">
              <CheckCircle2 size={40} className="text-vert mx-auto" />
              <h1 className="font-display text-noir mt-4 text-2xl font-extrabold">
                Mot de passe changé
              </h1>
              <p className="text-gris mt-2 text-sm">
                Vous êtes connecté — direction votre espace…
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
