import { NextResponse, type NextRequest } from "next/server";
import { CHANNEL_ID_RE } from "@/lib/defaultChannels";
import { getAvatar, getLatestVideo } from "@/lib/server/youtube";
import type { ChannelFeed, LatestResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

const MAX_IDS = 60;

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const ids = [...new Set((params.get("ids") ?? "").split(",").filter((id) => CHANNEL_ID_RE.test(id)))];
  if (!ids.length) return NextResponse.json({ error: "Pass ?ids=UC...,UC..." }, { status: 400 });
  if (ids.length > MAX_IDS) return NextResponse.json({ error: `At most ${MAX_IDS} channels` }, { status: 400 });

  const fresh = params.get("fresh") === "1";

  const results = await Promise.all(
    ids.map(async (channelId): Promise<ChannelFeed> => {
      const [video, avatar] = await Promise.allSettled([getLatestVideo(channelId, fresh), getAvatar(channelId)]);
      return {
        channelId,
        avatar: avatar.status === "fulfilled" ? avatar.value : null,
        video: video.status === "fulfilled" ? video.value : null,
        error: video.status === "rejected" ? "Not verified" : undefined,
      };
    }),
  );

  const body: LatestResponse = {
    feeds: Object.fromEntries(results.map((r) => [r.channelId, r])),
    fetchedAt: new Date().toISOString(),
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "no-store" } });
}
