// GET /api/press-releases?limit=3
// Reads Central's official press release RSS feed (ir.central.com) on the server and returns the
// newest releases as JSON that central.com is allowed to read (CORS).
// Vercel caches the response for an hour, so the IR site is hit at most about once an hour.

import { parseRss } from "../lib/parse-rss.js";

const FEED_URL = "https://ir.central.com/news-events/press-releases/rss";

// Sites allowed to read this JSON from the browser
const ALLOWED_ORIGINS = new Set([
  "https://www.central.com",
  "https://central.com",
  "https://central.qa.central.com",
]);

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 3, 1), 10);

  try {
    const response = await fetch(FEED_URL, {
      headers: { "User-Agent": "central.com press release feed" },
    });
    if (!response.ok) throw new Error(`Feed returned ${response.status}`);

    const items = parseRss(await response.text()).slice(0, limit);

    // Fresh for 1 hour at Vercel's edge; if the IR site is down, keep serving the last copy for a day
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({ source: FEED_URL, items });
  } catch (err) {
    console.error("press-releases:", err);
    res.setHeader("Cache-Control", "no-store");
    res.status(502).json({ error: "Could not load press releases", items: [] });
  }
}
