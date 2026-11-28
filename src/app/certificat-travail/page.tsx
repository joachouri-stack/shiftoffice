import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";

const TITLE = "Certificat de travail gratuit en PDF";
const DESC = "Générez un certificat de travail conforme gratuitement, sans compte : mentions obligatoires incluses, PDF téléchargeable immédiatement.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/certificat-travail",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="certificat-travail"
        h1="Certificat de travail gratuit : obligatoire à chaque fin de contrat"
        intro="Le certificat de travail est un document que l'employeur doit remettre au salarié à la fin de son contrat, quelle qu'en soit la cause. Générez-le en 2 minutes avec les mentions obligatoires, gratuitement."
        points={[
          "Mentions obligatoires : identité, dates d'entrée et de sortie, poste(s) occupé(s).",
          "Conforme aux exigences du Code du travail.",
          "PDF immédiat, gratuit, sans compte."
        ]}
      />
    </>
  );
}
