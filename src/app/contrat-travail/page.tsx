import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";
import { prixDoc } from "@/lib/documents";

const TITLE = "Contrat de travail CDI ou CDD en ligne";
const DESC = `Rédigez un contrat de travail CDI ou CDD avec toutes les clauses légales obligatoires : période d'essai, convention collective, PDF immédiat. ${prixDoc("contrat-travail")} €.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/contrat-travail",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="contrat-travail"
        h1="Contrat de travail CDI ou CDD : toutes les clauses obligatoires"
        intro="Embauchez l'esprit tranquille : le contrat est construit question par question, avec les clauses imposées par le Code du travail et votre convention collective, puis généré en PDF prêt à signer en deux exemplaires."
        points={[
          "CDI ou CDD, temps plein ou temps partiel.",
          "Période d'essai, durée du travail, rémunération, congés : tout est encadré.",
          "Clauses optionnelles au choix : confidentialité, mobilité, non-concurrence.",
          "Les informations de votre entreprise et du salarié sont réutilisées automatiquement."
        ]}
      />
    </>
  );
}
