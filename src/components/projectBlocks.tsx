import type { ProjectBlock } from "@/sanity/types";
import SanityImage from "./sanityImage";
import LoopVideo from "./loopVideo";
import VideoPlayer from "./videoPlayer";
import RichText from "./richText";

/** Renders a project's page content, block by block. */
export default function ProjectBlocks({ blocks }: { blocks: ProjectBlock[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        switch (block._type) {
          case "imageBlock":
            return (
              <div key={block._key} className="bg-neutral-900">
                <SanityImage image={block.image} alt={block.alt} priority={i < 2} />
              </div>
            );
          case "loopVideoBlock":
            return (
              <div key={block._key} className="relative w-full bg-neutral-900" style={{ aspectRatio: block.aspectRatio }}>
                <LoopVideo src={block.videoUrl} label={block.alt} />
              </div>
            );
          case "vimeoBlock":
            return (
              <div key={block._key} className="w-full" style={{ aspectRatio: block.aspectRatio ?? 16 / 9 }}>
                <VideoPlayer url={block.url} placeholder="" />
              </div>
            );
          case "textBlock":
            return <RichText key={block._key} value={block.body} />;
          default:
            return null;
        }
      })}
    </>
  );
}
