import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";
import { prixDoc } from "@/lib/documents";

const TITLE = "Bail commercial 3-6-9 ou dérogatoire en ligne";
const DESC = `Rédigez un bail commercial 3-6-9 ou un bail dérogatoire complet : clauses obligatoires, matériel, pas-de-porte, révision ILC. PDF immédiat, ${prixDoc("bail-commercial")} €.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/bail-commercial",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="bail-commercial"
        h1="Bail commercial : 3-6-9 ou dérogatoire, clauses complètes"
        intro="Louez un local commercial avec un bail solide : bail classique 3-6-9 ou bail dérogatoire de courte durée (3 ans maximum), destination des lieux, dépôt de garantie, pas-de-porte, inventaire du matériel et révision du loyer sur l'indice ILC."
        points={[
          "Bail 3-6-9 (résiliable par le preneur tous les 3 ans) ou bail dérogatoire (L. 145-5).",
          "Inventaire du matériel mis à disposition, pas-de-porte, dépôt de garantie.",
          "Clause de révision du loyer indexée sur l'ILC."
        ]}
      />
    </>
  );
}
