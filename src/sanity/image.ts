import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "./client";

const builder = createImageUrlBuilder({ projectId, dataset });

export const urlFor = (source: Parameters<typeof builder.image>[0]) => builder.image(source).auto("format").quality(85);

/** 1200×630 JPEG for link previews (og:image). Plain JPEG: some link-preview crawlers can't read WebP/AVIF. */
export const ogImage = (source: Parameters<typeof builder.image>[0]) => ({
  url: builder.image(source).width(1200).height(630).fit("crop").format("jpg").quality(85).url(),
  width: 1200,
  height: 630,
});
