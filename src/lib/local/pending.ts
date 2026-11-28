"use client";

/**
 * Document « en attente de paiement » : les données du formulaire sont
 * mises de côté juste avant la redirection vers Stripe, puis relues par la
 * page de succès pour générer le PDF une fois le paiement confirmé.
 *
 * Stockées en localStorage — PAS en sessionStorage — pour survivre à la
 * fermeture de l'onglet : le client peut revenir plus tard ou ouvrir le
 * reçu Stripe dans un autre onglet sans perdre son document. TTL 24 h.
 */

export type PendingDoc = {
  type: string;
  donnees: Record<string, unknown>;
  filename: string;
  ficheMeta?: unknown;
  docMeta?: unknown;
  /** Contexte de brouillon (?s=…) pour purger la bonne case après génération. */
  ctx?: string;
  exp?: number;
};

const TTL_MS = 24 * 3600 * 1000;
const key = (slug: string) => `shiftoffice:pending:${slug}`;

export function savePending(slug: string, p: PendingDoc): void {
  const payload = JSON.stringify({ ...p, exp: Date.now() + TTL_MS });
  try {
    localStorage.setItem(key(slug), payload);
  } catch {
    // Stockage local indisponible (mode privé strict…) : repli de session.
    try {
      sessionStorage.setItem(key(slug), payload);
    } catch {
      /* best-effort */
    }
  }
}

export function loadPending(slug: string): PendingDoc | null {
  try {
    const raw =
      localStorage.getItem(key(slug)) ?? sessionStorage.getItem(key(slug));
    if (!raw) return null;
    const p = JSON.parse(raw) as PendingDoc;
    if (p.exp && Date.now() > p.exp) {
      clearPending(slug);
      return null;
    }
    return p;
  } catch {
    return null;
  }
}

export function clearPending(slug: string): void {
  try {
    localStorage.removeItem(key(slug));
  } catch {
    /* ignore */
  }
  try {
    sessionStorage.removeItem(key(slug));
  } catch {
    /* ignore */
  }
}
