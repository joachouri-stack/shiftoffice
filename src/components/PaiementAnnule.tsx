"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { X } from "lucide-react";

/**
 * Bandeau affiché au retour d'un paiement Stripe annulé
 * (…?paiement=annule) : rien n'a été débité et la saisie est conservée
 * (brouillon automatique). Monté globalement dans le layout racine.
 */
function Bandeau() {
  const sp = useSearchParams();
  const [ferme, setFerme] = useState(false);
  if (ferme || sp.get("paiement") !== "annule") return null;
  return (
    <div className="bg-noir fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-start gap-3 rounded-xl p-4 text-white shadow-2xl">
      <div className="min-w-0 text-sm">
        <p className="font-bold">Paiement annulé — rien n&apos;a été débité.</p>
        <p className="mt-0.5 text-white/75">
          Votre saisie est conservée : vous pouvez reprendre où vous en étiez.
        </p>
      </div>
      <button
        onClick={() => setFerme(true)}
        aria-label="Fermer"
        className="shrink-0 rounded-md p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export function PaiementAnnule() {
  return (
    <Suspense fallback={null}>
      <Bandeau />
    </Suspense>
  );
}
