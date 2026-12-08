# cgp-press-feed

Serves the newest Central Garden & Pet press releases as JSON for the central.com homepage.

The press releases come from the official IR RSS feed
(`https://ir.central.com/news-events/press-releases/rss`). The browser can't read that feed from
central.com directly (the IR site doesn't allow it), so this small Vercel function reads it on the
server and passes it on.

## Endpoint

```
GET /api/press-releases?limit=3
```

```json
{
  "source": "https://ir.central.com/news-events/press-releases/rss",
  "items": [
    { "title": "…", "link": "https://ir.central.com/…", "date": "2026-11-23T21:05:00.000Z" }
  ]
}
```

- `limit`: 1–10, default 3.
- Cached at Vercel's edge for 1 hour. If the IR site is down, the last good copy keeps being served for up to a day.
- If nothing can be loaded, it returns `502` with `"items": []`, and the homepage shows a "Visit the Newsroom" link instead.
- Only `www.central.com`, `central.com` and `central.qa.central.com` can read it from a browser (CORS). Add other sites in `ALLOWED_ORIGINS` in `api/press-releases.js`.

## Deploy

This lives in the `cgp-press-feed/` folder of the `investor-news-feed` repo.

1. In Vercel: **Add New → Project**, import `rchern315/investor-news-feed`.
2. Set **Root Directory** to `cgp-press-feed`. Keep the other defaults (no build command needed), and deploy.
3. **Make sure the production URL is public:** Project → Settings → Deployment Protection. "Standard Protection" only protects preview URLs, which is fine. If "All Deployments" is on, central.com won't be able to load the feed.
4. Open `https://<your-project>.vercel.app/api/press-releases` and check you see JSON.
5. Put that URL in the homepage news section's `data-feed` attribute.

## Test

```
npm test
```

Runs the RSS parser and endpoint tests with sample data (no network needed).

## Before it goes live on www.central.com

This runs on a personal Vercel/GitHub account, which is fine for QA. For the live homepage, move it
to a CGP-owned account (or Azure) so the homepage news doesn't depend on one person's account.
