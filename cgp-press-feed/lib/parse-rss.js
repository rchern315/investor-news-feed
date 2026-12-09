// Small RSS 2.0 parser with no dependencies: returns [{ title, link, date }] newest first.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m)
    .replace(/<[^>]+>/g, "") // drop any HTML tags left in a title
    .replace(/\s+/g, " ")
    .trim();
}

function tag(block, name) {
  const match = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return match ? decode(match[1]) : "";
}

export function parseRss(xml) {
  const items = [];
  for (const [, block] of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)) {
    const title = tag(block, "title");
    const link = tag(block, "link") || tag(block, "guid");
    const published = new Date(tag(block, "pubDate"));
    // only keep links that are real web addresses
    if (!title || !/^https?:\/\//i.test(link)) continue;
    items.push({
      title,
      link,
      date: isNaN(published) ? null : published.toISOString(),
    });
  }
  return items.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
