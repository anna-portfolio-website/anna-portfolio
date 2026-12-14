import { createClient } from "@sanity/client";

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "7kppucy7";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";

// Read at build time only (static export) — public dataset, no token, bypass CDN for fresh content.
export const client = createClient({ projectId, dataset, apiVersion: "2025-01-01", useCdn: false, perspective: "published" });
