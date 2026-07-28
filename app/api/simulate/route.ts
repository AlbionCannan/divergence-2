import { NextRequest, NextResponse } from "next/server";
import { interpretIntervention } from "@/lib/anthropic";
import type { WorldState } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { worldState, divergenceYear, rawPrompt } = body as {
      worldState: WorldState;
      divergenceYear: number;
      rawPrompt: string;
    };

    if (!rawPrompt || !divergenceYear || !worldState) {
      return NextResponse.json(
        { error: "Missing worldState, divergenceYear, or rawPrompt" },
        { status: 400 }
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          error:
            "ANTHROPIC_API_KEY is not configured on the server. Add it to .env.local to enable live simulation.",
        },
        { status: 500 }
      );
    }

    const result = await interpretIntervention(worldState, {
      divergenceYear,
      rawPrompt,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("Simulation error:", err);
    return NextResponse.json(
      { error: "Simulation failed. See server logs for details." },
      { status: 500 }
    );
  }
}
