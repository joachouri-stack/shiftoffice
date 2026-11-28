import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";

const TITLE = "Attestation employeur gratuite en PDF";
const DESC = "Générez une attestation de travail conforme, gratuitement et sans compte : remplissez le formulaire, téléchargez le PDF immédiatement.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/attestation-employeur",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="attestation-employeur"
        h1="Attestation employeur gratuite : le justificatif en 2 minutes"
        intro="Un salarié vous demande un justificatif d'emploi pour un logement, une banque ou une administration ? Générez une attestation de travail datée et prête à signer, gratuitement, sans créer de compte."
        points={[
          "Toutes les mentions attendues : identité, poste, type de contrat, date d'embauche.",
          "PDF immédiat, prêt à imprimer et signer.",
          "Gratuit, sans compte, sans limite."
        ]}
        note="À ne pas confondre avec l'attestation France Travail (ex-Pôle emploi) de fin de contrat, qui se transmet via la DSN."
      />
    </>
  );
}
