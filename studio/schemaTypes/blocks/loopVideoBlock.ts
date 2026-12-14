import { defineField, defineType } from "sanity";

export const loopVideoBlock = defineType({
  name: "loopVideoBlock",
  title: "Looping video (silent)",
  description: "Short MP4 that autoplays, muted, on repeat — use instead of GIFs.",
  type: "object",
  fields: [
    defineField({
      name: "video",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "alt", title: "Description (for screen readers)", type: "string" }),
    defineField({
      name: "aspectRatio",
      title: "Aspect ratio (width ÷ height)",
      description: "e.g. 1.78 for 16:9. Reserves space so the page doesn't jump while loading.",
      type: "number",
      initialValue: 1.78,
      validation: (r) => r.required().positive(),
    }),
  ],
  preview: { select: { title: "alt" }, prepare: ({ title }) => ({ title: title || "Looping video" }) },
});
