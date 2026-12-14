type LoopVideoProps = {
  src: string;
  label?: string;
  className?: string;
};

/** Silent autoplaying loop — replaces the old animated GIFs. Fills its positioned parent. */
export default function LoopVideo({ src, label, className = "object-cover" }: LoopVideoProps) {
  return (
    <video
      src={src}
      aria-label={label}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      className={`absolute inset-0 h-full w-full ${className}`}
    />
  );
}
