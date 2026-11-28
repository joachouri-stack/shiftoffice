import { redirect } from "next/navigation";
import { DOCUMENTS, flowHref } from "@/lib/documents";

/**
 * Ancienne page de génération mono-formulaire, remplacée par les parcours
 * autonomes (/fiche-de-paie, /contrat-travail, …). On redirige pour ne pas
 * casser les anciens liens, en conservant les paramètres utiles :
 *  - paiement=annule (retour Stripe annulé → bandeau d'information)
 *  - s=… (contexte salarié → le bon brouillon est restauré)
 */
export default async function GenererRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ paiement?: string; s?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const doc = DOCUMENTS.find((d) => d.slug === slug);

  const q = new URLSearchParams();
  if (sp.paiement === "annule") q.set("paiement", "annule");
  if (typeof sp.s === "string" && /^[\w-]{1,64}$/.test(sp.s)) q.set("s", sp.s);
  const suffix = q.size > 0 ? `?${q.toString()}` : "";

  redirect(doc ? flowHref(doc.slug) + suffix : "/#produits");
}
