import type { Metadata } from "next";
import Flow from "./flow";
import { InfoDoc } from "@/components/flow/InfoDoc";
import { prixDoc } from "@/lib/documents";

const TITLE = "Lettre de licenciement conforme en ligne";
const DESC = `Rédigez une lettre de licenciement conforme : délais légaux vérifiés, indemnité et préavis calculés, aide à la rédaction des motifs. PDF immédiat, ${prixDoc("lettre-licenciement")} €.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  openGraph: {
    title: `${TITLE} | Shift Office`,
    description: DESC,
    url: "/lettre-licenciement",
  },
};

export default function Page() {
  return (
    <>
      <Flow />
      <InfoDoc
        slug="lettre-licenciement"
        h1="Lettre de licenciement : conforme, motivée, délais vérifiés"
        intro="Un licenciement exige une procédure stricte : convocation, entretien préalable, délais à respecter, lettre motivée. Le parcours vérifie vos dates, calcule l'indemnité légale et le préavis selon l'ancienneté, et vous aide à formuler des motifs précis et factuels."
        points={[
          "Motif personnel, faute grave/lourde ou motif économique.",
          "Délais légaux contrôlés à partir de vos dates (convocation, entretien, notification).",
          "Indemnité de licenciement et préavis calculés automatiquement.",
          "Aide à la rédaction : vos faits sont reformulés en motifs clairs et factuels."
        ]}
        note="Document fourni à titre de modèle : en cas de situation complexe ou contentieuse, faites valider la procédure par un conseil."
      />
    </>
  );
}
