import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";
import { prixDoc } from "@/lib/documents";

const TITLE = "Avenant au contrat de travail en ligne";
const DESC = `Rédigez un avenant au contrat : augmentation, changement de poste, temps partiel, prolongation CDD — contrôles SMIC inclus. PDF immédiat, ${prixDoc("avenant-contrat")} €.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/avenant-contrat",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="avenant-contrat"
        h1="Avenant au contrat de travail : officialisez chaque changement"
        intro="Augmentation de salaire, nouveau poste, passage à temps partiel, prolongation de CDD : toute modification du contrat se formalise par un avenant signé des deux parties. Générez-le en 2 minutes, avec les garde-fous utiles (SMIC, durées légales)."
        points={[
          "Augmentation, poste, durée du travail ou prolongation de CDD.",
          "La fiche du salarié est mise à jour automatiquement après génération.",
          "PDF en deux exemplaires, prêt à signer."
        ]}
      />
    </>
  );
}
