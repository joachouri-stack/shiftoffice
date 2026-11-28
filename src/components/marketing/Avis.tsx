import { FileText } from "lucide-react";

type UseCase = {
  profile: string;
  doc: string;
  text: string;
};

const USE_CASES: UseCase[] = [
  {
    profile: "La gérante d'une PME",
    doc: "Fiche de paie",
    text: "Génère chaque mois les fiches de paie de ses salariés en 2 minutes, cotisations calculées automatiquement.",
  },
  {
    profile: "Un artisan plombier",
    doc: "Contrat de travail",
    text: "Rédige un contrat CDD conforme pour un renfort de chantier, sans passer par un comptable.",
  },
  {
    profile: "Un propriétaire bailleur",
    doc: "Quittance de loyer",
    text: "Édite gratuitement la quittance mensuelle de son locataire, même un dimanche soir.",
  },
  {
    profile: "Le dirigeant d'une TPE",
    doc: "Rupture conventionnelle",
    text: "Prépare une convention de rupture conforme, avec l'indemnité calculée automatiquement.",
  },
  {
    profile: "Une auto-entrepreneuse",
    doc: "Attestation employeur",
    text: "Remet une attestation conforme en 2 minutes, sans créer de compte.",
  },
  {
    profile: "Un créateur de SASU",
    doc: "Statuts de société",
    text: "Génère les statuts de sa société en 2 minutes pour 19 €, prêts à déposer.",
  },
];

export function Avis() {
  return (
    <section className="bg-creme py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-or-border text-sm font-bold uppercase tracking-[0.16em]">
            Cas d&apos;usage
          </p>
          <h2 className="font-display text-noir mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Pensé pour les indépendants
          </h2>
        </div>

        {/* Scroll horizontal sur mobile, grille sur desktop */}
        <div className="mt-12 flex snap-x gap-5 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
          {USE_CASES.map((c) => (
            <article
              key={c.profile}
              className="border-or/20 w-[85vw] max-w-sm shrink-0 snap-start rounded-xl border bg-white p-6 shadow-sm sm:w-auto sm:max-w-none"
            >
              <p className="text-noir leading-relaxed">{c.text}</p>
              <div className="mt-5 flex items-center gap-3">
                <span className="bg-or/15 text-or-d grid h-10 w-10 place-items-center rounded-full">
                  <FileText size={18} />
                </span>
                <div>
                  <p className="text-noir text-sm font-bold">{c.profile}</p>
                  <p className="text-gris text-xs">{c.doc}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
