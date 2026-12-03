import type { MetadataRoute } from "next";
import { BASE_URL } from "@/constants/links";
import { CASE_STUDIES } from "@/content/caseStudies";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: BASE_URL, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...CASE_STUDIES.map((c) => ({
      url: `${BASE_URL}/projects/${c.slug}`,
      lastModified: now,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    { url: `${BASE_URL}/resume`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];
}
