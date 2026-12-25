import type { MetadataRoute } from "next";
import { SEEDED_BRANCHES } from "@/data/branches";
import { getServerEnv } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const { siteUrl } = getServerEnv();
  const lastModified = new Date("2026-12-25T00:00:00.000Z");

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/stores`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const branchRoutes: MetadataRoute.Sitemap = SEEDED_BRANCHES.map((branch) => ({
    url: `${siteUrl}/stores/${branch.slug}`,
    lastModified: new Date(branch.updatedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...branchRoutes];
}
