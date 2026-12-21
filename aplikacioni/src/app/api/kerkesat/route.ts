import { NextResponse } from "next/server";
import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";
import { dergoNjoftimPush } from "@/lib/push";
import { emriFormalProjektit } from "@/lib/udhetimet";
import { kontrolloPranimin } from "@/lib/pranimi-policy.mjs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const profili = await profiliIm();

    if (!profili) {
      return NextResponse.json(
        { error: "Kyçu në llogarinë tënde për të vazhduar." },
        { status: 401 }
      );
    }

    if (profili.roli !== "admin") {
      return NextResponse.json(
        { error: "Nuk ke leje për t'i parë kërkesat." },
        { status: 403 }
      );
    }

    const sql = getSql();
    const kerkesat = await sql`
      SELECT
        k.id,
        k.projekt_id,
        k.github_id,
        k.mesazhi,
        k.vendtakimi,
        k.status,
        k.krijuar_me,
        p.vende,
        p.emri AS projekti,
        pr.emri AS klienti
      FROM public.kerkesa_oferta k
      JOIN public.projektet p ON p.id = k.projekt_id
      JOIN public.profilet pr ON pr.github_id = k.github_id
      ORDER BY k.krijuar_me DESC
    `;

    return NextResponse.json(
      kerkesat.map((kerkesa) => ({
        ...kerkesa,
        id: Number(kerkesa.id),
        projekt_id: Number(kerkesa.projekt_id),
        vende: Number(kerkesa.vende),
        projekti: emriFormalProjektit(String(kerkesa.projekti), Number(kerkesa.projekt_id)),
      })),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Gabim gjatë marrjes së kërkesave:", error);
    return NextResponse.json(
      { error: "Kërkesat nuk mund të merren." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const profili = await profiliIm();

    if (!profili) {
      return NextResponse.json(
        { error: "Kyçu në llogarinë tënde për të vazhduar." },
        { status: 401 }
      );
    }

    if (profili.roli !== "admin") {
      return NextResponse.json(
        { error: "Nuk ke leje për trajtimin e kërkesave." },
        { status: 403 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Kërkesa duhet të përmbajë JSON të vlefshëm." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Të dhënat e kërkesës nuk janë valide." },
        { status: 400 }
      );
    }

    const payload = body as Record<string, unknown>;
    const idRaw = payload.id;
    const id =
      typeof idRaw === "number"
        ? idRaw
        : typeof idRaw === "string" && /^[1-9]\d*$/.test(idRaw)
          ? Number(idRaw)
          : Number.NaN;
    const veprimi = payload.veprimi;

    if (!Number.isSafeInteger(id) || id < 1) {
      return NextResponse.json(
        { error: "ID e kërkesës nuk është valide." },
        { status: 400 }
      );
    }

    if (veprimi !== "prano" && veprimi !== "refuzo") {
      return NextResponse.json(
        { error: "Veprimi nuk është valid." },
        { status: 400 }
      );
    }

    const sql = getSql();

    if (veprimi === "refuzo") {
      const refuzimi = await sql`
        WITH pergjigjja AS (
          UPDATE public.kerkesa_oferta
          SET status = 'refuzuar'
          WHERE id = ${id}
            AND status IN ('e_re', 'ne pritje')
          RETURNING id, projekt_id, github_id, status
        ), njoftimi AS (
          INSERT INTO public.njoftimet (github_id, kerkesa_id, lloji)
          SELECT github_id, id, 'refuzuar'
          FROM pergjigjja
          ON CONFLICT (kerkesa_id) DO NOTHING
          RETURNING id
        )
        SELECT p.id, p.projekt_id, p.github_id, p.status, n.id AS njoftim_id
        FROM pergjigjja p
        LEFT JOIN njoftimi n ON TRUE
      `;

      if (refuzimi.length === 0) {
        return NextResponse.json(
          { error: "Kërkesa është trajtuar më parë ose nuk u gjet." },
          { status: 409 }
        );
      }

      await dergoNjoftimPush(String(refuzimi[0].github_id), {
        title: "Kërkesa u refuzua",
        body: "Administratori e refuzoi kërkesën tënde.",
        url: "/panel",
        tag: `kerkesa-${id}`,
      });

      return NextResponse.json({ success: true, kerkesa: refuzimi[0] });
    }

    const gjendja = await sql`
      SELECT k.status, p.vende
      FROM public.kerkesa_oferta k
      JOIN public.projektet p ON p.id = k.projekt_id
      WHERE k.id = ${id}
      LIMIT 1
    `;
    const parakushtet = kontrolloPranimin({
      roli: profili.roli,
      status: String(gjendja[0]?.status ?? "mungon"),
      ekipe: Number(gjendja[0]?.vende ?? 0),
    });

    if (!parakushtet.lejohet) {
      const mesazhi = parakushtet.arsye === "pa_ekipe"
        ? "Nuk ka ekipe të disponueshme për këtë projekt."
        : parakushtet.arsye === "e_trajtuar"
          ? "Kërkesa është trajtuar më parë."
          : "Kërkesa nuk u gjet.";
      return NextResponse.json(
        { error: mesazhi },
        { status: parakushtet.statusHttp }
      );
    }

    // Një komandë SQL i mban kapacitetin, statusin dhe njoftimin në të
    // njëjtën transaksion. FOR UPDATE serializon përsëritjen e të njëjtës
    // kërkesë; WHERE p.vende > 0 e serializon garën për ekipin e fundit.
    const rezultati = await sql`
      WITH target AS (
        SELECT id, projekt_id, github_id
        FROM public.kerkesa_oferta
        WHERE id = ${id}
          AND status IN ('e_re', 'ne pritje')
        FOR UPDATE
      ),
      zbritja AS (
        UPDATE public.projektet p
        SET vende = p.vende - 1
        FROM target t
        WHERE p.id = t.projekt_id
          AND p.vende > 0
        RETURNING p.id
      ),
      pranimi AS (
        UPDATE public.kerkesa_oferta k
        SET status = 'ne_shqyrtim'
        FROM target t
        JOIN zbritja z ON z.id = t.projekt_id
        WHERE k.id = t.id
        RETURNING k.id, k.projekt_id, k.status, k.github_id
      ),
      njoftimi AS (
        INSERT INTO public.njoftimet (github_id, kerkesa_id, lloji)
        SELECT github_id, id, 'pranuar'
        FROM pranimi
        ON CONFLICT (kerkesa_id) DO NOTHING
        RETURNING id
      )
      SELECT p.id, p.projekt_id, p.github_id, p.status, n.id AS njoftim_id
      FROM pranimi p
      LEFT JOIN njoftimi n ON TRUE
    `;

    if (rezultati.length === 0) {
      return NextResponse.json(
        { error: "Kërkesa nuk u pranua. Mund të mos ketë vende të lira ose të jetë trajtuar më parë." },
        { status: 409 }
      );
    }

    await dergoNjoftimPush(String(rezultati[0].github_id), {
      title: "Kërkesa u pranua",
      body: "Administratori e pranoi kërkesën tënde.",
      url: "/panel",
      tag: `kerkesa-${id}`,
    });

    return NextResponse.json({ success: true, kerkesa: rezultati[0] });
  } catch (error) {
    console.error("Gabim gjatë trajtimit të kërkesës:", error);
    return NextResponse.json(
      { error: "Kërkesa nuk mund të përditësohet." },
      { status: 500 }
    );
  }
}
