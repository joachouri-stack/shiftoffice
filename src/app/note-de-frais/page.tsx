import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";

const TITLE = "Note de frais gratuite en PDF (TVA auto)";
const DESC = "Générez une note de frais professionnelle gratuite : TVA calculée automatiquement par ligne, totaux HT/TVA/TTC, PDF immédiat, sans compte.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/note-de-frais",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="note-de-frais"
        h1="Note de frais gratuite : TVA calculée, totaux automatiques"
        intro="Repas, carburant, péage, fournitures… Listez vos dépenses professionnelles : la TVA de chaque ligne est calculée selon son taux, les totaux HT, TVA et TTC se font tout seuls, et vous obtenez un PDF propre à joindre à votre comptabilité."
        points={[
          "TVA par ligne (20 %, 10 %, 5,5 %) et totaux HT/TVA/TTC automatiques.",
          "Catégories de dépenses prêtes à l'emploi.",
          "Gratuit, sans compte, sans limite."
        ]}
      />
    </>
  );
}
