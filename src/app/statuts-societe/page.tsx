import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";
import { prixDoc } from "@/lib/documents";

const TITLE = "Statuts de société SAS, SASU, SARL, EURL";
const DESC = `Générez les statuts de votre société (SAS, SASU, SARL, EURL) : capital, associés, gérance, aide à la rédaction de l'objet social. PDF immédiat, ${prixDoc("statuts-societe")} €.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/statuts-societe",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="statuts-societe"
        h1="Statuts de société : créez votre SAS, SASU, SARL ou EURL"
        intro="Les statuts sont l'acte fondateur de votre société. Répondez aux questions (forme, capital, associés, dirigeant, siège) et obtenez des statuts complets prêts pour le dépôt au greffe — avec une aide à la rédaction de l'objet social : décrivez votre activité en quelques mots, une formulation juridique large vous est proposée."
        points={[
          "SAS, SASU, SARL ou EURL — articles adaptés à la forme choisie.",
          "Objet social : aide à la rédaction à partir de votre activité.",
          "Capital, apports, parts ou actions, gérance/présidence, exercice social : tout y est."
        ]}
        note="Après signature, les statuts se déposent lors de l'immatriculation sur le guichet unique des formalités d'entreprises."
      />
    </>
  );
}
