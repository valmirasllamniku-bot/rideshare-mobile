import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).origin !== new URL(request.url).origin) {
    return Response.json({ error: "Kërkesa nuk u pranua." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Të dhënat nuk janë valide." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Të dhënat nuk janë valide." }, { status: 400 });
  }

  const data = body as Record<string, unknown>;
  const projektId = typeof data.projektId === "string" ? data.projektId : "";
  const emri = typeof data.emri === "string" ? data.emri.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const telefoni = typeof data.telefoni === "string" ? data.telefoni.trim() : "";
  const pershkrimi = typeof data.pershkrimi === "string" ? data.pershkrimi.trim() : "";

  if (
    !/^[1-9]\d*$/.test(projektId) ||
    emri.length < 2 || emri.length > 120 ||
    email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    telefoni.length < 5 || telefoni.length > 32 ||
    pershkrimi.length < 3 || pershkrimi.length > 2000
  ) {
    return Response.json({ error: "Kontrollo fushat e formularit." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const projects = await sql`SELECT id FROM projektet WHERE id = ${projektId} LIMIT 1`;
    if (projects.length === 0) {
      return Response.json({ error: "Projekti nuk u gjet." }, { status: 404 });
    }

    const rows = await sql`
      INSERT INTO kerkesa_kliente (projekt_id, emri, email, telefoni, pershkrimi)
      VALUES (${projektId}, ${emri}, ${email}, ${telefoni}, ${pershkrimi})
      RETURNING id
    `;

    return Response.json({ id: rows[0].id }, { status: 201 });
  } catch {
    return Response.json(
      { error: "Kërkesa nuk u ruajt në databazë. Kontrollo migrimin e databazës." },
      { status: 500 }
    );
  }
}
