import type { MetadataRoute } from "next";
import { getProjects } from "@/sanity/queries";
import { SITE_URL } from "@/site";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    { url: `${SITE_URL}/`, priority: 1 },
    { url: `${SITE_URL}/about/`, priority: 0.8 },
    ...projects.map((p) => ({ url: `${SITE_URL}/projects/${p.slug}/`, priority: 0.7 })),
  ];
}
