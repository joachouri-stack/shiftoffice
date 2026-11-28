"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  Mail,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { EmailCopy } from "@/components/documents/EmailCopy";
import { DOCUMENTS } from "@/lib/documents";
import { localStore, type LocalFiche, type LocalDoc } from "@/lib/local/store";
import { savePdf } from "@/lib/local/pdfs";
import { clearDraft } from "@/lib/local/draft";
import { loadPending, clearPending, type PendingDoc } from "@/lib/local/pending";

type Status = "loading" | "done" | "error" | "perdu";

/**
 * Page de retour après paiement Stripe : relit les données mises de côté
 * avant la redirection (localStorage, voir lib/local/pending.ts), fait
 * générer le PDF par le serveur (qui vérifie le paiement) et le télécharge.
 *
 * Filets de sécurité :
 *  - données introuvables (autre appareil/navigateur) → état « perdu » qui
 *    dit clairement de NE PAS repayer et donne la référence du paiement ;
 *  - échec de génération → bouton « Réessayer » (jamais « repayer »).
 */
function SuccessInner() {
  const params = useParams<{ slug: string }>();
  const search = useSearchParams();
  const sessionId = search.get("session_id") ?? "";
  const doc = DOCUMENTS.find((d) => d.slug === params.slug);

  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState<PendingDoc | null>(null);
  const started = useRef(false);

  async function run(premierAppel = false) {
    // Au premier appel (depuis l'effet), le statut est déjà « loading ».
    if (!premierAppel) setStatus("loading");
    let p = pending;
    if (!p) {
      p = loadPending(params.slug);
      if (p) setPending(p);
    }
    if (!p) {
      setStatus("perdu");
      return;
    }

    try {
      const res = await fetch("/api/documents/generer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type_document: p.type,
          donnees: p.donnees,
          session_id: sessionId,
        }),
      });
      if (!res.ok) {
        setStatus("error");
        setMessage(
          res.status === 402
            ? "Le paiement n'a pas pu être confirmé. Si vous avez été débité, écrivez-nous à johaneshift@gmail.com avec la référence ci-dessous."
            : "La génération a échoué — vos informations sont conservées, cliquez sur « Réessayer »."
        );
        return;
      }
      const blob = await res.blob();
      triggerDownload(blob, p.filename);
      // Historique local : fiche de paie (reprise) et/ou document (PDF).
      if (p.ficheMeta) {
        try {
          localStore.addFiche(p.ficheMeta as Omit<LocalFiche, "id">);
        } catch {
          /* historique best-effort */
        }
      }
      if (p.docMeta) {
        try {
          void savePdf(
            localStore.addDocument(p.docMeta as Omit<LocalDoc, "id">).id,
            blob
          );
        } catch {
          /* historique best-effort */
        }
      }
      clearPending(params.slug);
      // Purge du brouillon : la case exacte dépend du contexte (?s=salarié).
      clearDraft(p.ctx ? `${params.slug}:${p.ctx}` : params.slug);
      setStatus("done");
    } catch {
      setStatus("error");
      setMessage(
        "Une erreur réseau est survenue — vos informations sont conservées, cliquez sur « Réessayer »."
      );
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    run(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-creme min-h-dvh">
      <header className="bg-noir">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Logo theme="dark" />
          <Link
            href="/#produits"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/70 transition-colors hover:text-white"
          >
            <ArrowLeft size={16} />
            Tous les documents
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="border-or/20 rounded-2xl border bg-white p-8 text-center shadow-sm">
          {status === "loading" && (
            <>
              <Loader2 size={40} className="text-or mx-auto animate-spin" />
              <h1 className="font-display text-noir mt-5 text-2xl font-extrabold">
                Vérification du paiement…
              </h1>
              <p className="text-gris mt-2 text-sm">
                Nous générons votre document ({doc?.title ?? params.slug})…
              </p>
            </>
          )}

          {status === "done" && (
            <>
              <CheckCircle2 size={44} className="text-vert mx-auto" />
              <h1 className="font-display text-noir mt-5 text-2xl font-extrabold">
                Document généré 🎉
              </h1>
              <p className="text-gris mt-2 text-sm">
                Votre document «&nbsp;{doc?.title ?? params.slug}&nbsp;» a été
                téléchargé — il reste disponible dans Mon espace. Le
                téléchargement ne démarre pas&nbsp;?
              </p>
              <button
                onClick={() => run()}
                className="bg-orange hover:bg-orange-d mt-5 inline-flex items-center justify-center gap-2 rounded-[10px] px-6 py-3 text-sm font-bold text-white transition-colors"
              >
                <Download size={16} />
                Télécharger à nouveau
              </button>
              {pending && (
                <div className="mx-auto mt-2 max-w-sm text-left">
                  <EmailCopy
                    type={pending.type}
                    donnees={pending.donnees}
                    sessionId={sessionId}
                  />
                </div>
              )}
              <Link
                href="/espace"
                className="bg-noir mt-5 inline-flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-sm font-bold text-white"
              >
                Mon espace
              </Link>
            </>
          )}

          {status === "error" && (
            <>
              <XCircle size={44} className="mx-auto text-red-500" />
              <h1 className="font-display text-noir mt-5 text-2xl font-extrabold">
                Un souci est survenu
              </h1>
              <p className="text-gris mt-2 text-sm">{message}</p>
              {sessionId && (
                <p className="text-gris mt-2 break-all text-xs">
                  Référence du paiement&nbsp;: {sessionId}
                </p>
              )}
              <button
                onClick={() => run()}
                className="bg-orange hover:bg-orange-d mt-5 inline-flex items-center justify-center gap-2 rounded-[10px] px-6 py-3 text-sm font-bold text-white transition-colors"
              >
                <RefreshCw size={16} />
                Réessayer
              </button>
              <p className="text-gris mt-4 text-xs">
                Le problème persiste&nbsp;? Ne payez pas une seconde fois&nbsp;:
                écrivez-nous à <strong>johaneshift@gmail.com</strong> avec la
                référence ci-dessus, nous vous enverrons votre document.
              </p>
            </>
          )}

          {status === "perdu" && (
            <>
              <Mail size={44} className="text-or-d mx-auto" />
              <h1 className="font-display text-noir mt-5 text-2xl font-extrabold">
                Votre paiement est bien enregistré
              </h1>
              <p className="text-gris mt-3 text-sm leading-relaxed">
                Mais les informations saisies ne sont plus disponibles sur cet
                appareil (onglet, navigateur ou appareil différent).{" "}
                <strong className="text-noir">
                  Ne payez pas une seconde fois.
                </strong>{" "}
                Vérifiez d&apos;abord votre boîte email&nbsp;: le document vous
                a peut-être déjà été envoyé. Sinon, écrivez-nous à{" "}
                <strong className="text-noir">johaneshift@gmail.com</strong>{" "}
                avec la référence ci-dessous — nous vous enverrons votre
                document.
              </p>
              {sessionId && (
                <p className="bg-creme text-noir mt-4 break-all rounded-lg px-3 py-2 text-xs font-semibold">
                  Référence du paiement&nbsp;: {sessionId}
                </p>
              )}
              <Link
                href={`/${params.slug === "fiche-paie" ? "fiche-de-paie" : params.slug}`}
                className="text-gris hover:text-noir mt-5 inline-block text-sm font-semibold underline"
              >
                Revenir au formulaire
              </Link>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-creme grid min-h-dvh place-items-center">
          <Loader2 size={32} className="text-or animate-spin" />
        </div>
      }
    >
      <SuccessInner />
    </Suspense>
  );
}
