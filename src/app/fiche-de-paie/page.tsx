import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";
import { prixDoc } from "@/lib/documents";

const TITLE = "Fiche de paie en ligne conforme";
const DESC = `Générez une fiche de paie conforme en 2 minutes : cotisations URSSAF à jour calculées automatiquement, PDF téléchargeable immédiatement. ${prixDoc("fiche-paie")} €, sans abonnement.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/fiche-de-paie",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="fiche-paie"
        h1="Fiche de paie en ligne : conforme, calculée, prête en 2 minutes"
        intro="Établir un bulletin de salaire ne demande ni comptable ni logiciel de paie. Indiquez l'entreprise, le salarié et la rémunération : toutes les cotisations sociales se calculent automatiquement, en direct, et vous téléchargez un PDF conforme prêt à remettre au salarié."
        points={[
          "Cotisations salariales et patronales URSSAF à jour, calculées ligne par ligne.",
          "Saisie au choix du brut ou du net à payer souhaité (le brut est retrouvé automatiquement).",
          "Prélèvement à la source : votre taux, ou la grille du taux neutre appliquée d'office.",
          "Heures supplémentaires, primes et congés pris intégrés au calcul.",
          "Reprise automatique : la fiche du mois suivant se pré-remplit depuis la précédente."
        ]}
        note="Document fourni à titre de modèle à vérifier avant usage : il ne remplace pas la déclaration sociale nominative (DSN)."
      />
    </>
  );
}
