
"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./page.module.css";

export default function KerkesaPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);

  const [emri, setEmri] = useState("");
  const [email, setEmail] = useState("");
  const [telefoni, setTelefoni] = useState("");
  const [pershkrimi, setPershkrimi] = useState("");
  const [mesazhi, setMesazhi] = useState("");
  const [dukeDergo, setDukeDergo] = useState(false);

  async function dergoKerkesen(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMesazhi("");
    setDukeDergo(true);

    try {
      const response = await fetch("/api/kerkesat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projektId: id, emri, email, telefoni, pershkrimi }),
      });
      if (!response.ok) throw new Error("Kërkesa nuk u ruajt.");

      setMesazhi("Kërkesa u dërgua. Administratori do ta shohë në panel.");
      setEmri("");
      setEmail("");
      setTelefoni("");
      setPershkrimi("");
    } catch {
      setMesazhi("Kërkesa nuk u dërgua. Kontrollo lidhjen dhe provo përsëri.");
    } finally {
      setDukeDergo(false);
    }
  }

  return (
    <main className={styles.shell}>
      <a className={styles.backLink} href={`/projekti/${id}`}>← Kthehu te projekti</a>
      <div className={styles.heading}>
        <span>KËRKESË PËR OFERTË</span>
        <h1>Kërko ofertë</h1>
        <p>Na trego pak për projektin tënd dhe do të të kontaktojmë.</p>
      </div>
      <div className={styles.projectTag}>Projekti #{id}</div>

      <form className={styles.form} onSubmit={dergoKerkesen}>
        <label htmlFor="emri">Emri dhe mbiemri</label>
        <input required value={emri} onChange={(e) => setEmri(e.target.value)}
          id="emri"
          placeholder="Shkruaj emrin"
          autoComplete="name" />

        <label htmlFor="email">Email</label>
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          id="email"
          placeholder="Shkruaj emailin"
          autoComplete="email" />

        <label htmlFor="telefoni">Numri i telefonit</label>
        <input required value={telefoni} onChange={(e) => setTelefoni(e.target.value)}
          id="telefoni"
          placeholder="Shkruaj numrin"
          autoComplete="tel" />

        <label htmlFor="pershkrimi">Përshkrimi i kërkesës</label>
        <textarea required value={pershkrimi} onChange={(e) => setPershkrimi(e.target.value)}
          id="pershkrimi"
          placeholder="Përshkruaj çfarë dëshiron të ndërtosh..."
          rows={5} />

        <button type="submit" disabled={dukeDergo}>
          {dukeDergo ? "Duke dërguar…" : "Dërgo kërkesën"}
        </button>
      </form>

      {mesazhi && <p className={styles.message} role="status">{mesazhi}</p>}

      <button className={styles.secondaryButton} type="button" onClick={() => router.push(`/projekti/${id}`)}>
        Anulo
      </button>
    </main>
  );
}
