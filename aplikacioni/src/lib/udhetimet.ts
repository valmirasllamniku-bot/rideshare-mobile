
import "server-only";
import { getSql } from "./db";

export type Projekt = {
  id: number;
  emri: string;
  lokacioni: string;
  cmimi: string;
  vende: number;
  pershkrimi: string;
};

const EMRAT_PUNIMEVE: Record<number, { emri: string; pershkrimi: string }> = {
  4: {
    emri: "Punime murature për ndërtimin e mureve të shtëpisë",
    pershkrimi: "Punime profesionale murature për ndërtimin e mureve të brendshme dhe të jashtme të shtëpisë.",
  },
  5: {
    emri: "Punime murature për renovimin e banesës",
    pershkrimi: "Punime profesionale murature për ndërtimin e ndarjeve të reja dhe riparimin e mureve ekzistuese të banesës.",
  },
  6: {
    emri: "Ndërtimi i murit rrethues",
    pershkrimi: "Zbatim i murit rrethues me blloqe ndërtimore dhe përgatitje për suvatim.",
  },
  7: {
    emri: "Punime fasade dhe termoizolim",
    pershkrimi: "Vendosje e termoizolimit, rrjetës përforcuese dhe shtresës përfundimtare të fasadës.",
  },
  8: {
    emri: "Suvatimi i mureve të brendshme",
    pershkrimi: "Suvatim dhe rrafshim i mureve të brendshme, të gatshme për ngjyrosje.",
  },
};

export function emriFormalProjektit(emri: string, projektiId?: number): string {
  const emriIProjektit = projektiId ? EMRAT_PUNIMEVE[projektiId]?.emri : undefined;
  if (emriIProjektit) return emriIProjektit;

  const emriNormal = emri.toLocaleLowerCase("sq-AL");

  if (/zid|murator|muratur/.test(emriNormal)) {
    return /renov|banes/.test(emriNormal)
      ? "Punime murature për renovimin e banesës"
      : "Punime murature për ndërtimin e mureve të shtëpisë";
  }

  return emri;
}

export function standardizoProjektin(projekti: Projekt): Projekt {
  const punimi = EMRAT_PUNIMEVE[projekti.id];
  if (punimi) return { ...projekti, ...punimi };

  const emri = emriFormalProjektit(projekti.emri, projekti.id);

  if (emri === projekti.emri) return projekti;

  const pershkrimi = /renov|banes/i.test(projekti.emri)
    ? "Punime profesionale murature për ndërtimin e ndarjeve të reja dhe riparimin e mureve ekzistuese të banesës."
    : "Punime profesionale murature për ndërtimin e mureve të brendshme dhe të jashtme të shtëpisë.";

  return { ...projekti, emri, pershkrimi };
}

export async function gjejProjektet(): Promise<Projekt[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id, emri, lokacioni, cmimi, vende, pershkrimi
    FROM public.projektet
    ORDER BY id
  `;

  return rows.map((row) => standardizoProjektin(row as Projekt));
}

export async function gjejProjektin(
  id: string
): Promise<Projekt | undefined> {
  const sql = getSql();
  const numerId = Number(id);

  if (!Number.isInteger(numerId) || numerId < 1) {
    return undefined;
  }

  const rows = await sql`
    SELECT id, emri, lokacioni, cmimi, vende, pershkrimi
    FROM projektet
    WHERE id = ${numerId}
    LIMIT 1
  `;

  const projekti = rows[0] as Projekt | undefined;
  return projekti ? standardizoProjektin(projekti) : undefined;
}
// Funksionet per marrjen e projekteve nga databaza Neon.
