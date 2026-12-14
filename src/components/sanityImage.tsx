/* eslint-disable @next/next/no-img-element -- static export: Sanity's CDN does the resizing */
import { urlFor } from "@/sanity/image";
import type { SanityImage as SanityImageType } from "@/sanity/types";

const WIDTHS = [480, 768, 1080, 1440, 1920, 2560];

type Props = {
  image: SanityImageType;
  alt?: string;
  sizes?: string;
  className?: string;
  /** Load immediately (above the fold). */
  priority?: boolean;
  /** Crop to the box with object-cover instead of keeping the image's own aspect ratio. */
  fill?: boolean;
};

/** Responsive <img> served from Sanity's image CDN (WebP/AVIF, resized per screen). */
export default function SanityImage({ image, alt = "", sizes = "(max-width: 1280px) 100vw, 1280px", className = "", priority, fill }: Props) {
  if (!image?.asset) return null;
  const { width, height } = image.asset.metadata.dimensions;
  const widths = WIDTHS.filter((w) => w < width).concat(width);
  const isSvg = image.asset.url.endsWith(".svg");
  const src = isSvg ? image.asset.url : urlFor(image).width(Math.min(1920, width)).url();
  const srcSet = isSvg ? undefined : widths.map((w) => `${urlFor(image).width(w).url()} ${w}w`).join(", ");

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      width={width}
      height={height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={fill ? `absolute inset-0 h-full w-full object-cover ${className}` : `block h-auto w-full ${className}`}
      style={image.asset.metadata.lqip && !fill ? { backgroundImage: `url(${image.asset.metadata.lqip})`, backgroundSize: "cover" } : undefined}
    />
  );
}
