import Link from "next/link";
import { prixDoc } from "@/lib/documents";

/**
 * Bloc éditorial rendu CÔTÉ SERVEUR sous chaque parcours de génération.
 * C'est lui qui donne aux moteurs de recherche un vrai contenu indexable
 * (h1 + texte) : les parcours eux-mêmes sont des composants client qui ne
 * rendent rien au SSR. Visible par l'utilisateur sous le formulaire.
 */
export function InfoDoc({
  slug,
  h1,
  intro,
  points,
  note,
}: {
  slug: string;
  h1: string;
  intro: string;
  points: string[];
  note?: string;
}) {
  const prix = prixDoc(slug);
  return (
    <section className="bg-creme">
      <div className="mx-auto max-w-2xl px-4 pb-16 sm:px-6">
        <div className="border-or/20 rounded-2xl border bg-white p-6 sm:p-8">
          <h1 className="font-display text-noir text-xl font-extrabold leading-snug sm:text-2xl">
            {h1}
          </h1>
          <p className="text-gris mt-3 text-sm leading-relaxed">{intro}</p>
          <ul className="mt-4 space-y-2">
            {points.map((p) => (
              <li key={p} className="text-gris flex gap-2 text-sm leading-relaxed">
                <span className="text-vert shrink-0 font-bold">✓</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="text-noir mt-5 text-sm font-semibold">
            {prix > 0
              ? `${prix} € — paiement à l'acte, sans abonnement ni compte obligatoire.`
              : "100 % gratuit, sans compte et sans limite."}{" "}
            <Link href="/#produits" className="text-orange hover:underline">
              Voir les 12 documents
            </Link>
          </p>
          {note && <p className="text-gris mt-3 text-xs leading-relaxed">{note}</p>}
        </div>
      </div>
    </section>
  );
}
