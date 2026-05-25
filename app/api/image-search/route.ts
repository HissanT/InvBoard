import { NextResponse } from "next/server";
import { z } from "zod";
import { searchImages } from "@/lib/image-search";

const requestSchema = z.object({
  characterName: z.string().min(1),
  showTitle: z.string().min(1),
  yearEra: z.string().optional().default(""),
  actorName: z.string().optional().default(""),
  blockedKeywords: z.array(z.string()).optional().default([])
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid image search request.", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    return NextResponse.json(await searchImages(parsed.data));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Image search failed." },
      { status: 502 }
    );
  }
}
