import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRss } from "../lib/parse-rss.js";

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>Press Releases</title>
  <item>
    <title><![CDATA[Central Garden &amp; Pet to Participate in Investor Conferences]]></title>
    <link>https://ir.central.com/news-events/press-releases/detail/2/investor-conferences</link>
    <pubDate>Fri, 20 Nov 2026 13:00:00 GMT</pubDate>
  </item>
  <item>
    <title>Central Garden &amp; Pet Reports Fourth Quarter and Fiscal Year 2026 Financial Results</title>
    <link>https://ir.central.com/news-events/press-releases/detail/1/q4-results</link>
    <pubDate>Mon, 23 Nov 2026 21:05:00 GMT</pubDate>
  </item>
  <item>
    <title>No link, should be skipped</title>
    <pubDate>Mon, 16 Nov 2026 13:00:00 GMT</pubDate>
  </item>
  <item>
    <title>Bad link, should be skipped</title>
    <link>javascript:alert(1)</link>
  </item>
</channel></rss>`;

test("parses items, decodes entities, sorts newest first, skips bad links", () => {
  const items = parseRss(SAMPLE);
  assert.equal(items.length, 2);
  assert.equal(items[0].title, "Central Garden & Pet Reports Fourth Quarter and Fiscal Year 2026 Financial Results");
  assert.equal(items[0].date, "2026-11-23T21:05:00.000Z");
  assert.equal(items[1].title, "Central Garden & Pet to Participate in Investor Conferences");
  assert.match(items[1].link, /^https:\/\/ir\.central\.com\//);
});

test("returns an empty list for an empty feed", () => {
  assert.deepEqual(parseRss("<rss><channel></channel></rss>"), []);
});
