import { NextResponse, type NextRequest } from "next/server";
import { resolveChannel } from "@/lib/server/youtube";

export const dynamic = "force-dynamic";

/** Resolves a @handle / channel URL / channel id into { channelId, name, handle }. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  try {
    const { channelId, name, handle } = await resolveChannel(q);
    return NextResponse.json({ channel: { channelId, name, handle } });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not find that channel";
    return NextResponse.json({ error: message }, { status: 404 });
  }
}
