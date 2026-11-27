import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/* ------------------------------------------------------------------ */
/*  LIVE FOOTBALL NEWS API                                             */
/*  Aggregates headlines from multiple RSS feeds + platform editorial  */
/* ------------------------------------------------------------------ */

type RSSArticle = {
  id: string;
  title: string;
  link: string;
  description: string;
  pubDate: string;
  image: string | null;
  source: string;
  sourceIcon: string;
};

/* ---- RSS feed sources (football-specific) ---- */
const RSS_FEEDS = [
  {
    url: "https://www.skysports.com/rss/11095",
    source: "Sky Sports",
    sourceIcon: "⚡",
  },
  {
    url: "https://www.espn.com/espn/rss/soccer/news",
    source: "ESPN FC",
    sourceIcon: "🏟️",
  },
];

/* ---- Parse RSS XML with regex (no XML lib needed) ---- */
function parseRSSItems(xml: string, source: string, sourceIcon: string): RSSArticle[] {
  const items: RSSArticle[] = [];

  // Split on <item> tags
  const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRegex.exec(xml)) !== null) {
    const block = match[1];

    const title = extractTag(block, "title")?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, "$1")?.trim() ?? "";
    const rawLink = extractTag(block, "link")?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, "$1")?.trim() ?? "";
    const link = rawLink;
    const description =
      extractTag(block, "description")
        ?.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, "$1")
        ?.replace(/<[^>]*>/g, "")
        ?.trim() ?? "";
    const pubDate = extractTag(block, "pubDate")?.trim() ?? "";

    // Try multiple image sources
    let image: string | null = null;
    // <enclosure url="..." />
    const enclosureMatch = block.match(/<enclosure[^>]+url=["']([^"']+)["']/i);
    if (enclosureMatch) image = enclosureMatch[1];
    // <media:thumbnail url="..." />
    if (!image) {
      const mediaMatch = block.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
      if (mediaMatch) image = mediaMatch[1];
    }
    // <media:content url="..." />
    if (!image) {
      const contentMatch = block.match(/<media:content[^>]+url=["']([^"']+)["']/i);
      if (contentMatch) image = contentMatch[1];
    }
    // <image> inside item
    if (!image) {
      const imgUrlMatch = block.match(/<image>\s*<url>([^<]+)<\/url>/i);
      if (imgUrlMatch) image = imgUrlMatch[1];
    }

    if (title && link) {
      items.push({
        id: `rss-${Buffer.from(link).toString("base64url").slice(0, 24)}`,
        title,
        link,
        description: description.slice(0, 300),
        pubDate,
        image,
        source,
        sourceIcon,
      });
    }
  }

  return items;
}

function extractTag(xml: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = xml.match(regex);
  return match ? match[1] : null;
}

/* ---- Time-ago helper ---- */
function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  if (isNaN(then)) return "";
  const diffMs = now - then;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/* ---- Fetch a single feed with timeout ---- */
async function fetchFeed(
  feedUrl: string,
  source: string,
  sourceIcon: string,
  timeoutMs = 6000
): Promise<RSSArticle[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const res = await fetch(feedUrl, {
      signal: controller.signal,
      next: { revalidate: 300 }, // Cache for 5 minutes
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Z-Sports-Centre/1.0)",
        Accept: "application/rss+xml, application/xml, text/xml",
      },
    });
    clearTimeout(timer);

    if (!res.ok) return [];

    const xml = await res.text();
    return parseRSSItems(xml, source, sourceIcon);
  } catch {
    // Network timeout or other failure — silently skip this feed
    return [];
  }
}

/* ================================================================== */
/*  GET /api/news                                                      */
/*  Query params:                                                      */
/*    q       — search filter                                          */
/*    source  — "live" | "editorial" | "all" (default: "all")          */
/* ================================================================== */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const sourceFilter = request.nextUrl.searchParams.get("source") ?? "all";

  const liveArticles: RSSArticle[] = [];
  const editorialResults: any[] = [];

  /* ---- Live RSS articles ---- */
  if (sourceFilter === "live" || sourceFilter === "all") {
    const feedPromises = RSS_FEEDS.map((f) => fetchFeed(f.url, f.source, f.sourceIcon));
    const feedResults = await Promise.allSettled(feedPromises);

    for (const result of feedResults) {
      if (result.status === "fulfilled") {
        liveArticles.push(...result.value);
      }
    }

    // Sort by date (newest first)
    liveArticles.sort(
      (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
    );
  }

  /* ---- Editorial (platform DB articles) ---- */
  if (sourceFilter === "editorial" || sourceFilter === "all") {
    try {
      const articles = await prisma.newsArticle.findMany({
        where: q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { summary: { contains: q, mode: "insensitive" } },
                { tags: { has: q } },
              ],
            }
          : undefined,
        select: {
          id: true,
          title: true,
          summary: true,
          coverImage: true,
          publishedAt: true,
          externalSourceUrl: true,
          author: true,
          tags: true,
          readTimeMinutes: true,
          isFeatured: true,
          category: { select: { name: true } },
        },
        orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
        take: 15,
      });

      editorialResults.push(
        ...articles.map((a) => ({
          id: a.id,
          title: a.title,
          description: a.summary ?? "",
          image: a.coverImage,
          link: a.externalSourceUrl ?? "#",
          pubDate: a.publishedAt.toISOString(),
          source: "Z-Sports Editorial",
          sourceIcon: "📰",
          category: a.category.name,
          author: a.author,
          readTime: a.readTimeMinutes,
          isFeatured: a.isFeatured,
          tags: a.tags,
        }))
      );
    } catch {
      // DB connection fail — continue with live articles only
    }
  }

  /* ---- Merge & filter ---- */
  const allArticles = [
    ...liveArticles.map((a) => ({
      ...a,
      timeAgo: timeAgo(a.pubDate),
      category: "Live Update",
      author: a.source,
      readTime: Math.max(2, Math.ceil((a.description?.length ?? 100) / 200)),
      isFeatured: false,
      tags: [] as string[],
      isLive: true,
    })),
    ...editorialResults.map((a) => ({
      ...a,
      timeAgo: timeAgo(a.pubDate),
      isLive: false,
    })),
  ];

  // Apply text search filter to live articles if present
  const filtered = q
    ? allArticles.filter(
        (a) =>
          a.title.toLowerCase().includes(q.toLowerCase()) ||
          a.description.toLowerCase().includes(q.toLowerCase())
      )
    : allArticles;

  return NextResponse.json({
    articles: filtered.slice(0, 40),
    meta: {
      liveFeedCount: liveArticles.length,
      editorialCount: editorialResults.length,
      totalReturned: filtered.length,
      lastFetched: new Date().toISOString(),
      sources: RSS_FEEDS.map((f) => f.source),
    },
  });
}
