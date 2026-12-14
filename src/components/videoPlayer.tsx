/** Vimeo embed in background mode: autoplay, muted, looped, no controls. Loads only when scrolled near. */
export default function VideoPlayer({ url, title = "Project video" }: { url: string; title?: string }) {
  const src = `${url}${url.includes("?") ? "&" : "?"}background=1&autoplay=1&loop=1&muted=1&dnt=1`;
  return (
    <iframe
      src={src}
      loading="lazy"
      allow="autoplay; fullscreen; picture-in-picture"
      title={title}
      className="block h-full w-full border-0"
    />
  );
}
