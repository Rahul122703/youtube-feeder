# FavVideos

The latest upload from each of your favourite YouTube channels, grouped by category and shown in your priority order.

- YouTube-style cards: thumbnail, title, channel avatar, views, "x days ago", priority badge, NEW badge (< 24h)
- Responsive: category sidebar on desktop (≥1024px), category chips on phone/tablet, 1–4 column grid
- **Manage** drawer (full screen on phones) with three tabs:
  - **Channels**: add by `@handle` or URL, drag-and-drop priority (mouse, touch or keyboard: focus the grip, Space, arrows, Space), up/down, open on YouTube, move to another category, remove (with Undo)
  - **Categories**: create (name + colour), rename (tap the name), recolour (tap the dot), reorder, delete (with Undo)
  - **Settings**: recent window, System/Light/Dark theme, reset to defaults
- Filter by category, sort by **Priority** or **Newest**
- Channels with nothing in the last N days (3/7/14/30/60) move to a compact **No recent uploads** list under each category
- **Installable PWA**: "Install app" button (Chrome/Edge/Android; on iPhone use Share → Add to Home Screen). Opens offline with your last-loaded videos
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

## PWA

- Manifest: [src/app/manifest.ts](src/app/manifest.ts). Service worker: [public/sw.js](public/sw.js) (registered only in production builds, so `npm run dev` never serves stale files)
- Icons are generated from [scripts/icon.svg](scripts/icon.svg): edit it, then run `node scripts/generate-icons.mjs`
- Installing needs HTTPS (or `localhost`), so test with `npm run build && npm start` or on the deployed site
