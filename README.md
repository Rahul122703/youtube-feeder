# FavVideos

The latest upload from each of your favourite YouTube channels, grouped by category and shown in your priority order.

- YouTube-style cards: thumbnail, title, channel avatar, views, "x days ago", priority badge, NEW badge (< 24h)
- **Manage channels** drawer: drag-and-drop (mouse, touch or keyboard: focus the grip, Space, arrows, Space), up/down buttons, add by `@handle` or URL, remove, reset to default
- Sort by **Priority** or **Newest**
- No database and no API key. Your list and order live in your browser's `localStorage`

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

Production: `npm run build && npm start`, or deploy the folder to Vercel as-is.

## How it works

The browser can't read YouTube data directly (CORS), so two small Next.js API routes run server-side:

| Route | What it does |
| --- | --- |
| `GET /api/latest?ids=UC…,UC…` | Reads each channel's public RSS feed for the `UULF…` playlist (long-form uploads only: Shorts and live streams are excluded) and returns the newest video. Cached 10 min in memory; `&fresh=1` bypasses the cache (used by the refresh button). |
| `GET /api/resolve?q=@handle` | Turns a handle or URL into a channel id + name (used by "Add a channel"). |

If a feed can't be fetched, the card says **Not verified** and links to the channel. Nothing is invented.

Default channels live in [src/lib/defaultChannels.ts](src/lib/defaultChannels.ts).
