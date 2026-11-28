import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";
import { prixDoc } from "@/lib/documents";

const TITLE = "Reçu pour solde de tout compte en ligne";
const DESC = `Générez un reçu pour solde de tout compte conforme : salaire dû, congés payés, indemnités détaillés, total calculé — PDF immédiat. ${prixDoc("solde-tout-compte")} €.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/solde-tout-compte",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="solde-tout-compte"
        h1="Reçu pour solde de tout compte : le récapitulatif de fin de contrat"
        intro="À la fin d'un contrat, l'employeur remet au salarié un reçu détaillant toutes les sommes versées : salaire du dernier mois, indemnité de congés payés, indemnités de rupture. Détaillez chaque montant, le document fait les totaux et rappelle les règles du reçu (signature, délai de dénonciation de 6 mois)."
        points={[
          "Chaque somme détaillée ligne par ligne, total calculé automatiquement.",
          "Mention légale du délai de dénonciation de 6 mois.",
          "PDF en deux exemplaires, prêt à signer."
        ]}
      />
    </>
  );
}
