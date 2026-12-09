"use client";

import { useEffect, useState } from "react";

type Veprimi = (formData: FormData) => void | Promise<void>;

export default function FormaKerkese({
  action,
  kerkesa,
  projektId,
  vendtakimiKey,
}: {
  action: Veprimi;
  kerkesa?: { id: number; mesazhi: string; vendtakimi?: string };
  projektId?: string;
  vendtakimiKey?: string;
}) {
  const [online, setOnline] = useState(true);
  const [vendtakimi, setVendtakimi] = useState(kerkesa?.vendtakimi ?? "");

  useEffect(() => {
    function kontrollo() {
      setOnline(navigator.onLine);
    }
    kontrollo();
    window.addEventListener("online", kontrollo);
    window.addEventListener("offline", kontrollo);
    return () => {
      window.removeEventListener("online", kontrollo);
      window.removeEventListener("offline", kontrollo);
    };
  }, []);

  useEffect(() => {
    if (kerkesa) return;
    const key = vendtakimiKey ?? (projektId ? `ndertimtari-vendtakimi-${projektId}` : "ndertimtari-vendtakimi-panel");
    const timer = window.setTimeout(() => {
      setVendtakimi(window.localStorage.getItem(key) ?? "");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [kerkesa, projektId, vendtakimiKey]);

  return (
    <form
      className="app-form"
      action={action}
      onSubmit={(event) => {
        if (!navigator.onLine) {
          event.preventDefault();
          setOnline(false);
        }
      }}
    >
      {kerkesa ? (
        <>
          <input type="hidden" name="id" value={kerkesa.id} />
          <label htmlFor="vendtakimi">Adresa e vendtakimit</label>
          <input id="vendtakimi" name="vendtakimi" maxLength={500} value={vendtakimi} onChange={(event) => setVendtakimi(event.target.value)} placeholder="P.sh. Prishtinë, lagjja Dardania" />
          <label htmlFor="mesazhi">Ndrysho përshkrimin</label>
          <textarea
            id="mesazhi"
            name="mesazhi"
            rows={4}
            minLength={3}
            maxLength={500}
            required
            defaultValue={kerkesa.mesazhi}
          />
          <button type="submit" disabled={!online}>Ruaj ndryshimet</button>
        </>
      ) : (
        <>
          <label htmlFor="vendtakimi">Adresa e vendtakimit</label>
          <input id="vendtakimi" name="vendtakimi" maxLength={500} value={vendtakimi} onChange={(event) => setVendtakimi(event.target.value)} placeholder="P.sh. Prishtinë, lagjja Dardania" />
          {projektId ? (
            <input type="hidden" name="projektId" value={projektId} />
          ) : (
            <>
              <label htmlFor="projektId">Zgjidh projektin</label>
              <select id="projektId" name="projektId" defaultValue="" required>
                <option value="" disabled>Zgjidh projektin</option>
                <option value="1">Projekti 1 – Ndërtim shtëpie</option>
                <option value="2">Projekti 2 – Objekt afarist</option>
                <option value="3">Projekti 3 – Renovim banese</option>
                <option value="4">Projekti 4 – Punime murature për shtëpi</option>
                <option value="5">Projekti 5 – Muraturë për renovim banese</option>
                <option value="6">Projekti 6 – Ndërtimi i murit rrethues</option>
                <option value="7">Projekti 7 – Punime fasade dhe termoizolim</option>
                <option value="8">Projekti 8 – Suvatimi i mureve</option>
              </select>
            </>
          )}
          <label htmlFor="mesazhi">Përshkrimi i kërkesës</label>
          <br />
          <textarea
            id="mesazhi"
            name="mesazhi"
            rows={4}
            minLength={3}
            maxLength={500}
            required
            placeholder="Shkruaj çfarë pune të nevojitet."
          />
          <br />
          <button type="submit" disabled={!online}>Dërgo kërkesën</button>
        </>
      )}
      {!online && (
        <p role="status">Je offline. Lidhja e internetit nevojitet për këtë veprim.</p>
      )}
    </form>
  );
}
