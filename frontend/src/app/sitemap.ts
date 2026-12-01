import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteOrigin =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);

  if (!siteOrigin) {
    return [];
  }

  return [
    {
      url: new URL("/", siteOrigin).toString(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
