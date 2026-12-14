import type { PortableTextBlock } from "@portabletext/react";

export type SanityImage = {
  _type: "image";
  asset: { _id: string; url: string; metadata: { dimensions: { width: number; height: number; aspectRatio: number }; lqip?: string } };
  hotspot?: { x: number; y: number };
  crop?: { top: number; bottom: number; left: number; right: number };
};

export type ImageBlock = { _type: "imageBlock"; _key: string; image: SanityImage; alt?: string };
export type LoopVideoBlock = { _type: "loopVideoBlock"; _key: string; videoUrl: string; alt?: string; aspectRatio: number };
export type VimeoBlock = { _type: "vimeoBlock"; _key: string; url: string; aspectRatio?: number };
export type TextBlock = { _type: "textBlock"; _key: string; body: PortableTextBlock[] };
export type ProjectBlock = ImageBlock | LoopVideoBlock | VimeoBlock | TextBlock;

export type ProjectSummary = {
  title: string;
  slug: string;
  role?: string;
  description?: string;
  cover?: SanityImage;
  coverVideoUrl?: string;
  /** Small version of the cover video for the home menu tiles. */
  coverVideoPreviewUrl?: string;
};

export type Project = ProjectSummary & { seoDescription?: string; blocks: ProjectBlock[] };

export type SiteSettings = {
  name: string;
  tagline: string;
  seoDescription?: string;
  links: { _key: string; label: string; url: string }[];
};

export type About = {
  intro: PortableTextBlock[];
  avatar?: SanityImage;
  clients: { _key: string; name: string; logo?: SanityImage; height?: number }[];
  awards: { _key: string; title: string; url?: string; logo?: SanityImage; logoWidth?: number }[];
  contact: PortableTextBlock[];
  seoDescription?: string;
};
