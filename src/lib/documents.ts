/** Catalogue des documents générables (module pur, réutilisable partout). */

export type DocItem = {
  slug: string;
  title: string;
  badge: string;
  price: number; // 0 = gratuit
  desc: string;
  tags: string[];
  /** true = accessible sans compte (gratuit) */
  free: boolean;
};

/**
 * Ordre stratégique de la vitrine (grille de 3 colonnes) :
 *  Rangée 1 — les plus demandés : le produit star (fiche de paie), un
 *             gratuit d'appel (certificat) et l'embauche (contrat).
 *  Rangée 2 — 100 % gratuite : attestation, note de frais, quittance —
 *             l'essai sans risque qui installe la confiance.
 *  Rangée 3 — le moment « fin de contrat » : solde, rupture, licenciement
 *             (documents qui s'achètent souvent ensemble).
 *  Rangée 4 — les gros tickets : avenant, statuts, bail commercial.
 */
export const DOCUMENTS: DocItem[] = [
  // ── Rangée 1 : les plus demandés ─────────────────────────────
  {
    slug: "fiche-paie",
    title: "Fiche de paie",
    badge: "Le + demandé",
    price: 8,
    desc: "Bulletin de salaire conforme, cotisations URSSAF à jour calculées automatiquement.",
    tags: ["URSSAF à jour", "Cotisations", "Net imposable"],
    free: false,
  },
  {
    slug: "certificat-travail",
    title: "Certificat de travail",
    badge: "Gratuit",
    price: 0,
    desc: "Certificat de travail conforme à remettre au salarié en fin de contrat.",
    tags: ["Fin de contrat", "Sans compte", "PDF immédiat"],
    free: true,
  },
  {
    slug: "contrat-travail",
    title: "Contrat de travail",
    badge: "CDI / CDD",
    price: 5,
    desc: "CDI ou CDD avec toutes les clauses légales obligatoires.",
    tags: ["Clauses légales", "Période d'essai", "Convention collective"],
    free: false,
  },
  // ── Rangée 2 : les gratuits du quotidien ─────────────────────
  {
    slug: "attestation-employeur",
    title: "Attestation employeur",
    badge: "Gratuit",
    price: 0,
    desc: "Attestation de travail conforme, prête à remettre, sans compte (différente de l'attestation France Travail).",
    tags: ["Mentions obligatoires", "Sans compte", "PDF immédiat"],
    free: true,
  },
  {
    slug: "note-de-frais",
    title: "Note de frais",
    badge: "Gratuit",
    price: 0,
    desc: "Relevé de dépenses professionnelles avec calcul TVA automatique.",
    tags: ["Calcul TVA auto", "Sans compte", "PDF immédiat"],
    free: true,
  },
  {
    slug: "quittance-loyer",
    title: "Quittance de loyer",
    badge: "Gratuit",
    price: 0,
    desc: "Quittance pour votre locataire : loyer, charges et total calculés.",
    tags: ["Loyer + charges", "Sans compte", "PDF immédiat"],
    free: true,
  },
  // ── Rangée 3 : la fin de contrat ─────────────────────────────
  {
    slug: "solde-tout-compte",
    title: "Solde de tout compte",
    badge: "Fin de contrat",
    price: 3,
    desc: "Reçu pour solde de tout compte : salaire, congés payés et indemnités détaillés, total calculé.",
    tags: ["Indemnités", "Congés payés", "Reçu légal"],
    free: false,
  },
  {
    slug: "rupture-conventionnelle",
    title: "Rupture conventionnelle",
    badge: "Indemnité calculée",
    price: 5,
    desc: "Convention de rupture conforme, indemnité spécifique calculée. Demande d'homologation à faire sur TéléRC.",
    tags: ["Homologation TéléRC", "Indemnité", "Rétractation 15 j"],
    free: false,
  },
  {
    slug: "lettre-licenciement",
    title: "Lettre de licenciement",
    badge: "Légal",
    price: 12,
    desc: "Lettre conforme avec calcul des indemnités et délais légaux vérifiés.",
    tags: ["Indemnités calculées", "Délais légaux", "Faute grave", "Licenciement éco"],
    free: false,
  },
  // ── Rangée 4 : les gros tickets ──────────────────────────────
  {
    slug: "avenant-contrat",
    title: "Avenant au contrat",
    badge: "Flexible",
    price: 5,
    desc: "Modification du contrat : salaire, poste, horaires, prolongation CDD.",
    tags: ["Salaire", "Poste", "Temps partiel", "Clauses à jour"],
    free: false,
  },
  {
    slug: "statuts-societe",
    title: "Statuts de société",
    badge: "SAS / SARL",
    price: 19,
    desc: "Statuts juridiques pour créer votre société (SAS, SASU, SARL, EURL).",
    tags: ["SASU / EURL", "Capital", "Gérance"],
    free: false,
  },
  {
    slug: "bail-commercial",
    title: "Bail commercial",
    badge: "3-6-9 / précaire",
    price: 9,
    desc: "Bail 3-6-9 ou bail précaire : clauses complètes, matériel inclus, pas-de-porte.",
    tags: ["3-6-9 ou précaire", "Pas-de-porte", "Matériel inventorié", "Révision ILC"],
    free: false,
  },
];

export function formatPrice(price: number): string {
  return price === 0 ? "Gratuit" : `${price} €`;
}

/** Route du parcours de génération d'un document (seul « fiche-paie » diffère de son slug). */
export function flowHref(slug: string): string {
  return slug === "fiche-paie" ? "/fiche-de-paie" : `/${slug}`;
}

/** Prix catalogue d'un document (0 si gratuit ou inconnu). */
export function prixDoc(slug: string): number {
  return DOCUMENTS.find((d) => d.slug === slug)?.price ?? 0;
}
