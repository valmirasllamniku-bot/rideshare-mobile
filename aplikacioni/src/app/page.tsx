import FaqjaKryesore from "@/components/FaqjaKryesore";
import { gjejProjektet, type Projekt } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

export default async function Home() {
  let projektet: Projekt[] = [];
  let gabimFillestar = false;

  try {
    projektet = await gjejProjektet();
  } catch (error) {
    console.error("Nuk u ngarkuan projektet në faqen kryesore:", error);
    projektet = [];
    gabimFillestar = true;
  }

  return <FaqjaKryesore projektetFillestare={projektet} gabimFillestar={gabimFillestar} />;
}
