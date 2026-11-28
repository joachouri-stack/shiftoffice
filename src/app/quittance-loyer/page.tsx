import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";

const TITLE = "Quittance de loyer gratuite en PDF";
const DESC = "Générez une quittance de loyer gratuite pour votre locataire : loyer, charges et total calculés, PDF immédiat, sans compte.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/quittance-loyer",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="quittance-loyer"
        h1="Quittance de loyer gratuite : à remettre à votre locataire"
        intro="Propriétaire bailleur ? La quittance de loyer est due gratuitement à tout locataire qui la demande. Générez-la en 2 minutes : loyer, charges, période et total sont mis en forme dans un PDF propre, à envoyer ou imprimer."
        points={[
          "Loyer + charges détaillés, total calculé automatiquement.",
          "Vos logements et locataires sont mémorisés pour les mois suivants.",
          "Gratuit, sans compte, sans limite — chaque mois."
        ]}
      />
    </>
  );
}
