import type { Metadata } from "next";
import { ogImage } from "@/sanity/image";
import type { SanityImage } from "@/sanity/types";
import { SITE_URL } from "@/site";

/** Title, description, canonical URL and link-preview (Open Graph / Twitter) tags for one page. */
export function pageMetadata({
  title,
  description,
  path,
  image,
  siteName,
}: {
  title: string;
  description?: string;
  path: string;
  image?: SanityImage;
  siteName: string;
}): Metadata {
  const images = image?.asset ? [{ ...ogImage(image), alt: title }] : undefined;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName, title, description, images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images },
  };
}
