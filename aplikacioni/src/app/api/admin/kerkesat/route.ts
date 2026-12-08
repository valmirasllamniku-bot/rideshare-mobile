import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { profiliIm } from "@/lib/lejet";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "Duhet të hysh në llogari." }, { status: 401 });
  }

  const profile = await profiliIm();
  if (profile?.roli !== "admin") {
    return Response.json({ error: "Vetëm administratori mund t’i shohë kërkesat." }, { status: 403 });
  }

  try {
    const sql = getSql();
    const [kerkesatKliente, kerkesatLlogarive] = await Promise.all([
      sql`
      SELECT
        'klient-' || k.id::text AS id,
        k.projekt_id AS "projektId",
        p.emri AS "projektEmri",
        k.emri,
        k.email,
        k.telefoni,
        k.pershkrimi,
        k.krijuar_me AS "krijuarMe",
          k.status
      FROM kerkesa_kliente k
      JOIN projektet p ON p.id = k.projekt_id
      `,
      sql`
        SELECT
          'llogari-' || k.id::text AS id,
          k.projekt_id AS "projektId",
          p.emri AS "projektEmri",
          pr.emri,
          NULL::text AS email,
          NULL::text AS telefoni,
          k.mesazhi AS pershkrimi,
          k.krijuar_me AS "krijuarMe",
          k.status
        FROM kerkesa_oferta k
        JOIN projektet p ON p.id = k.projekt_id
        JOIN profilet pr ON pr.github_id = k.github_id
      `,
    ]);
    const rows = [...kerkesatKliente, ...kerkesatLlogarive]
      .sort(
        (a, b) =>
          new Date(String(b.krijuarMe)).getTime() -
          new Date(String(a.krijuarMe)).getTime()
      )
      .slice(0, 100);

    return Response.json(rows, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return Response.json(
      { error: "Nuk u lexuan kërkesat. Kontrollo migrimin e databazës." },
      { status: 500 }
    );
  }
}

const statusetLejuara = new Set([
  "e_re",
  "ne_shqyrtim",
  "pranuar",
  "refuzuar",
  "perfunduar",
]);

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return Response.json({ error: "Duhet të hysh në llogari." }, { status: 401 });
  }

  const profile = await profiliIm();
  if (profile?.roli !== "admin") {
    return Response.json({ error: "Vetëm administratori mund t’i ndryshojë kërkesat." }, { status: 403 });
  }

  let body: { id?: unknown; status?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Të dhënat nuk janë valide." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id : "";
  const status = typeof body.status === "string" ? body.status : "";
  const match = /^(llogari|klient)-(\d+)$/.exec(id);

  if (!match || !statusetLejuara.has(status)) {
    return Response.json({ error: "ID ose status i pavlefshëm." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const rows = match[1] === "llogari"
      ? await sql`
          UPDATE public.kerkesa_oferta
          SET status = ${status}
          WHERE id = ${match[2]}
          RETURNING id
        `
      : await sql`
          UPDATE public.kerkesa_kliente
          SET status = ${status}
          WHERE id = ${match[2]}
          RETURNING id
        `;

    if (rows.length === 0) {
      return Response.json({ error: "Kërkesa nuk u gjet." }, { status: 404 });
    }

    return Response.json({ success: true, id, status });
  } catch {
    return Response.json(
      { error: "Statusi nuk u ruajt. Kontrollo migrimin e databazës." },
      { status: 500 }
    );
  }
}
