'use client'

import { motion } from "framer-motion"
import LoopVideo from "./loopVideo"
import SanityImage from "./sanityImage"

/** Project cover: looping video if set, else the still. `project` is a menu item or a Sanity project. */
export default function CoverImage({ project }) {
    const id = project.slug ?? project.id;
    const videoUrl = project.coverVideoUrl;

    return (
        <motion.div
            className="relative aspect-4/3 h-full bg-neutral-900"
            layoutId={id}
        >
            {videoUrl ? (
                <LoopVideo src={videoUrl} label={project.title ?? project.name} />
            ) : project.cover ? (
                <SanityImage image={project.cover} alt={project.title ?? project.name} fill priority sizes="(max-width: 1400px) 100vw, 1400px" />
            ) : null}
        </motion.div>
    )
}
