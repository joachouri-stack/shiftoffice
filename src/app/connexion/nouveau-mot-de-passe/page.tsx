import type { Metadata } from "next";
import { NouveauMotDePasseForm } from "./form";

export const metadata: Metadata = {
  title: "Nouveau mot de passe",
  robots: { index: false, follow: false },
};

export default function NouveauMotDePassePage() {
  return <NouveauMotDePasseForm />;
}
