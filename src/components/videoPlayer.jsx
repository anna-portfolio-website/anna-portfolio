'use client';

import { useState } from 'react';
import Image from 'next/image';

/** Vimeo embed in background mode: autoplay, muted, looped, no controls. */
export default function VideoPlayer({ url, placeholder }) {
    const [isVideoLoaded, setIsVideoLoaded] = useState(false);
    const src = `${url}${url.includes('?') ? '&' : '?'}background=1&autoplay=1&loop=1&muted=1&dnt=1`;

    return (
        <>
            {!isVideoLoaded && placeholder &&
                <Image src={placeholder} alt='' fill={true} className='object-cover overflow-hidden' />
            }
            <iframe
                src={src}
                onLoad={() => setIsVideoLoaded(true)}
                allow="autoplay; fullscreen; picture-in-picture"
                title="Project video"
                className="block h-full w-full border-0"
            />
        </>
    )
}
