"use client";

import { useEffect, useState } from "react";

type KerkesaAdmin = {
  id: string;
  projektId: number;
  projektEmri: string;
  emri: string;
  email: string | null;
  telefoni: string | null;
  pershkrimi: string;
  krijuarMe: string;
  status: string;
};

export default function AdminKerkesat() {
  const [kerkesat, setKerkesat] = useState<KerkesaAdmin[]>([]);
  const [gabim, setGabim] = useState("");
  const [teReja, setTeReja] = useState(0);
  const [dukeRuajtur, setDukeRuajtur] = useState<string | null>(null);

  async function ndryshoStatusin(id: string, status: string) {
    setDukeRuajtur(id);
    setGabim("");
    try {
      const response = await fetch("/api/admin/kerkesat", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok) throw new Error("Statusi nuk u ruajt.");
      setKerkesat((aktualet) =>
        aktualet.map((kerkesa) =>
          kerkesa.id === id ? { ...kerkesa, status } : kerkesa
        )
      );
    } catch {
      setGabim("Statusi nuk u ruajt. Rifresko faqen dhe provo përsëri.");
    } finally {
      setDukeRuajtur(null);
    }
  }

  useEffect(() => {
    let aktiv = true;
    let ishteKontrolliPare = true;
    let idsParaprak: Set<string> | null = null;

    async function lexoKerkesat() {
      try {
        const response = await fetch("/api/admin/kerkesat", { cache: "no-store" });
        if (!response.ok) throw new Error("Paneli nuk mund t’i lexojë kërkesat.");
        const data = (await response.json()) as KerkesaAdmin[];
        if (!aktiv) return;

        const idsTani = new Set(data.map((kerkesa) => kerkesa.id));
        if (!ishteKontrolliPare && idsParaprak) {
          const saTeReja = data.reduce(
            (numri, kerkesa) => numri + (idsParaprak!.has(kerkesa.id) ? 0 : 1),
            0
          );
          if (saTeReja > 0) setTeReja((numri) => numri + saTeReja);
        }

        idsParaprak = idsTani;
        ishteKontrolliPare = false;
        setKerkesat(data);
        setGabim("");
      } catch {
        if (aktiv) setGabim("Lidhja me kërkesat u ndërpre. Po provojmë përsëri.");
      }
    }

    void lexoKerkesat();
    const interval = window.setInterval(() => void lexoKerkesat(), 3000);
    return () => {
      aktiv = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <section className="admin-requests" aria-live="polite">
      <h2>Kërkesat e klientëve</h2>
      <p>Lista kontrollohet automatikisht çdo 3 sekonda.</p>
      {teReja > 0 && (
        <p role="status">
          Mbërritën {teReja} {teReja === 1 ? "kërkesë e re" : "kërkesa të reja"}.
        </p>
      )}
      {gabim && <p role="alert">{gabim}</p>}
      {!gabim && kerkesat.length === 0 && <p>Nuk ka ende kërkesa.</p>}
      {kerkesat.map((kerkesa) => (
        <article className="admin-request" key={kerkesa.id}>
          <h3>{kerkesa.projektEmri}</h3>
          <p><strong>{kerkesa.emri}</strong> · {new Date(kerkesa.krijuarMe).toLocaleString()}</p>
          <p>
            {kerkesa.email ? <a href={`mailto:${kerkesa.email}`}>{kerkesa.email}</a> : "Pa email"}
            {kerkesa.telefoni ? ` · ${kerkesa.telefoni}` : ""}
          </p>
          <p>{kerkesa.pershkrimi}</p>
          <label htmlFor={`status-${kerkesa.id}`}>Ndrysho statusin</label>
          <select
            id={`status-${kerkesa.id}`}
            value={kerkesa.status}
            disabled={dukeRuajtur === kerkesa.id}
            onChange={(event) => void ndryshoStatusin(kerkesa.id, event.target.value)}
          >
            <option value="e_re">E re</option>
            <option value="ne_shqyrtim">Në shqyrtim</option>
            <option value="pranuar">Pranuar</option>
            <option value="refuzuar">Refuzuar</option>
            <option value="perfunduar">Përfunduar</option>
          </select>
          {dukeRuajtur === kerkesa.id && <span role="status"> Po ruhet…</span>}
          <hr />
        </article>
      ))}
    </section>
  );
}
