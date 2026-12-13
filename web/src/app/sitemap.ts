import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/cards";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    ...["spider", "freecell", "jewel", "2048", "wordle", "reaction", "klondike", "pyramid", "tripeaks"].map((g) => ({
      url: `${SITE_URL}/${g}/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    { url: `${SITE_URL}/about/`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/privacy/`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];
}
