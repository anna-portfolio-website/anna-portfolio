'use client'

import Image from "next/image"
import { motion } from "framer-motion"
import LoopVideo from "./loopVideo"

// Projects whose cover is an animated loop rather than a still.
const VIDEO_COVERS = new Set(["unlimint", "a4_award"]);

export default function CoverImage({ id }) {
    return (
        <motion.div
            className="relative aspect-4/3 h-full bg-neutral-900"
            layoutId={id}
        >
            {VIDEO_COVERS.has(id) ? (
                <LoopVideo src={`/${id}/${id}_cover.mp4`} label={id} />
            ) : (
                <Image
                    src={`/${id}/${id}_cover.jpg`}
                    alt={id}
                    fill
                    priority={true}
                    className="object-cover"
                    sizes="(max-width: 1400px) 100vw, 1400px"
                />
            )}
        </motion.div>
    )
}
