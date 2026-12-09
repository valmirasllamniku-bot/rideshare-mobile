import "server-only";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSql } from "@/lib/db";

export type Profil = {
  id: string;
  emri: string;
  roli: "klient" | "admin";
};

export type Kerkesa = {
  id: number;
  projekt_id: number;
  mesazhi: string;
  vendtakimi: string;
  status: string;
  krijuar_me: string;
  vende: number;
};

export async function profiliIm(): Promise<Profil | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  const idValide = id && (/^\d+$/.test(id) || /^google:[A-Za-z0-9._-]+$/.test(id));

  if (!idValide) {
    return null;
  }

  const sql = getSql();

  await sql`
    INSERT INTO profilet (github_id, emri)
    VALUES (${id}, ${session.user.name ?? "Klient"})
    ON CONFLICT (github_id) DO NOTHING
  `;
  const rows = await sql`
    SELECT github_id AS id, emri, roli
    FROM profilet
    WHERE github_id = ${id}
    LIMIT 1
  `;

  const profili = rows[0] as Profil | undefined;
  if (!profili || (profili.roli !== "klient" && profili.roli !== "admin")) {
    return null;
  }

  // Roli i ruajtur në databazë vlen njësoj për Google dhe GitHub.
  return profili;
}
export async function kerkesaIme(): Promise<Kerkesa | null> {
  const p = await profiliIm();

  if (!p) {
    return null;
  }

  const sql = getSql();

  const rows = await sql`
    SELECT k.id, k.projekt_id, k.mesazhi, k.vendtakimi, k.status, k.krijuar_me, p.vende
    FROM kerkesa_oferta k
    JOIN projektet p ON p.id = k.projekt_id
    WHERE k.github_id = ${p.id}
    ORDER BY k.id DESC
    LIMIT 1
  `;

  return (rows[0] as Kerkesa | undefined) ?? null;
}

export async function krijoKerkesen(
  projektId: string,
  mesazhi: string,
  vendtakimi: string
): Promise<string> {
  const p = await profiliIm();

  if (!p) return "hyr";
  if (p.roli !== "klient") return "ndaluar";

  if (!/^[1-9]\d*$/.test(projektId)) return "fushe";

  const tekst = mesazhi.trim();
  const adresa = vendtakimi.trim();

  if (tekst.length < 3 || tekst.length > 500 || adresa.length > 500) {
    return "fushe";
  }

  const sql = getSql();

  const projektet = await sql`
    SELECT id
    FROM projektet
    WHERE id = ${projektId}
    LIMIT 1
  `;

  if (projektet.length === 0) {
    return "projekt";
  }

  await sql`
    INSERT INTO kerkesa_oferta (projekt_id, github_id, mesazhi, vendtakimi)
    VALUES (${projektId}, ${p.id}, ${tekst}, ${adresa})
  `;

  return "krijuar";
}

export async function ndryshoKerkesen(
  id: string,
  mesazhi: string,
  vendtakimi: string
): Promise<string> {
  const p = await profiliIm();

  if (!p) return "hyr";
  if (p.roli !== "klient") return "ndaluar";

  if (!/^[1-9]\d*$/.test(id)) return "fushe";

  const tekst = mesazhi.trim();
  const adresa = vendtakimi.trim();

  if (tekst.length < 3 || tekst.length > 500 || adresa.length > 500) {
    return "fushe";
  }

  const sql = getSql();

  const rows = await sql`
    UPDATE kerkesa_oferta
    SET mesazhi = ${tekst}, vendtakimi = ${adresa}
    WHERE id = ${id}
      AND github_id = ${p.id}
    RETURNING id
  `;

  return rows.length === 1 ? "ruajtur" : "ndaluar";
}
