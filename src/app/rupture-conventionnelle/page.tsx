import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";
import { prixDoc } from "@/lib/documents";

const TITLE = "Rupture conventionnelle en ligne";
const DESC = `Générez la convention de rupture conventionnelle avec indemnité légale calculée et rappel des délais officiels. PDF immédiat, ${prixDoc("rupture-conventionnelle")} €.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/rupture-conventionnelle",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="rupture-conventionnelle"
        h1="Rupture conventionnelle : la convention et l'indemnité calculée"
        intro="La rupture conventionnelle permet de mettre fin à un CDI d'un commun accord. Générez la convention avec l'indemnité spécifique calculée à partir de l'ancienneté et du salaire, et le rappel des étapes : signature, délai de rétractation de 15 jours, demande d'homologation à déposer sur TéléRC."
        points={[
          "Indemnité spécifique calculée (au moins l'indemnité légale de licenciement).",
          "Calendrier des délais légaux : rétractation (15 jours), homologation (15 jours ouvrables).",
          "Convention en deux exemplaires, prête à signer."
        ]}
        note="La demande d'homologation s'effectue ensuite gratuitement sur le téléservice officiel TéléRC."
      />
    </>
  );
}
