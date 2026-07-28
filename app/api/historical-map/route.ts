import { NextRequest, NextResponse } from "next/server";
import {
  bracketingYears,
  fetchSnapshot,
  cropToBbox,
  EUROPE_BBOX,
} from "@/lib/historicalBasemaps";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const yearParam = req.nextUrl.searchParams.get("year");
    const year = yearParam ? Number(yearParam) : 1453;

    const { before, after, t } = bracketingYears(year);

    const [beforeGeo, afterGeo] = await Promise.all([
      fetchSnapshot(before),
      fetchSnapshot(after),
    ]);

    return NextResponse.json({
      before: { year: before, data: cropToBbox(beforeGeo, EUROPE_BBOX) },
      after: { year: after, data: cropToBbox(afterGeo, EUROPE_BBOX) },
      t,
    });
  } catch (err) {
    console.error("historical-map error:", err);
    return NextResponse.json(
      { error: "Failed to load historical map data" },
      { status: 500 }
    );
  }
}
