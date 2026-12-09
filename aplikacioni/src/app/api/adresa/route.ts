import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const lat = Number(url.searchParams.get("lat"));
  const lon = Number(url.searchParams.get("lon"));

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return NextResponse.json(
      { error: "Koordinatat e vendndodhjes nuk janë valide." },
      { status: 400 }
    );
  }

  try {
    const reverseUrl = new URL("https://nominatim.openstreetmap.org/reverse");
    reverseUrl.searchParams.set("format", "jsonv2");
    reverseUrl.searchParams.set("lat", String(lat));
    reverseUrl.searchParams.set("lon", String(lon));
    reverseUrl.searchParams.set("addressdetails", "1");
    reverseUrl.searchParams.set("accept-language", "sq");

    const response = await fetch(reverseUrl, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Accept-Language": "sq",
        "User-Agent": "Ndertimtari/1.0 (https://rideshare-mobile-eight.vercel.app)",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Shërbimi i adresave nuk u përgjigj." },
        { status: 502 }
      );
    }

    const result: { display_name?: unknown } = await response.json();
    const address =
      typeof result.display_name === "string" ? result.display_name.trim() : "";

    if (!address) {
      return NextResponse.json(
        { error: "Nuk u gjet adresë për këtë vendndodhje." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { address, attribution: "© OpenStreetMap contributors" },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Adresa nuk mund të merret tani. Provo përsëri." },
      { status: 502 }
    );
  }
}
