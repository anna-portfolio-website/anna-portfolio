import { urlFor } from "@/sanity/image";
import type { SanityImage as SanityImageType } from "@/sanity/types";
import LoopVideo from "./loopVideo";
import SanityImage from "./sanityImage";

type CoverProject = {
  title?: string;
  name?: string;
  cover?: SanityImageType;
  coverVideoUrl?: string;
  coverVideoPreviewUrl?: string;
};

type Props = {
  project: CoverProject;
  /** "menu": small home tile (uses the small preview video). "page": top of a project page. */
  variant: "menu" | "page";
};

/** Project cover: a looping video when there is one for this size, else the still. */
export default function CoverImage({ project, variant }: Props) {
  const label = project.title ?? project.name;
  const isMenu = variant === "menu";
  const videoUrl = isMenu ? project.coverVideoPreviewUrl : project.coverVideoUrl;
  const poster = project.cover?.asset ? urlFor(project.cover).width(isMenu ? 640 : 1280).url() : undefined;

  return (
    <div className="relative aspect-4/3 h-full bg-neutral-900">
      {videoUrl ? (
        <LoopVideo src={videoUrl} label={label} poster={poster} />
      ) : project.cover ? (
        <SanityImage
          image={project.cover}
          alt={label}
          fill
          priority={!isMenu}
          sizes={isMenu ? "(max-width: 640px) 50vw, 25vw" : "(max-width: 1280px) 100vw, 1280px"}
        />
      ) : null}
    </div>
  );
}
