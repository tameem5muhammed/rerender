import { NextResponse } from "next/server";
import { importTweet } from "@/lib/import-tweet";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Paste a link to a post." }, { status: 400 });
  }

  const url = typeof body === "object" && body && "url" in body ? String((body as { url: unknown }).url ?? "") : "";

  try {
    const result = await importTweet(url);
    return NextResponse.json(result);
  } catch (error) {
    console.error("tweet import", error);
    const message = error instanceof Error ? error.message : "Couldn't load that post.";
    const status = message.startsWith("Paste a link") ? 400 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
