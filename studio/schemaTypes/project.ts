import { defineArrayMember, defineField, defineType } from "sanity";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "role", type: "string", description: 'e.g. "Graphic Design"' }),
    defineField({
      name: "description",
      title: "Short description",
      type: "string",
      description: 'Shown in the header as "<role> for <description>".',
    }),
    defineField({ name: "seoDescription", title: "Search engine description", type: "text", rows: 2 }),
    defineField({
      name: "cover",
      title: "Cover (still image)",
      type: "image",
      options: { hotspot: true },
      description: "Shown in the menu. Add a cover video below to animate it.",
    }),
    defineField({
      name: "coverVideo",
      title: "Cover video (optional)",
      type: "file",
      options: { accept: "video/mp4" },
      description: "Plays at the top of the project page. MP4 (H.264), at most 1920px wide.",
    }),
    defineField({
      name: "coverVideoPreview",
      title: "Cover video, small version for the menu (optional)",
      type: "file",
      options: { accept: "video/mp4" },
      description:
        "Animates the project's tile on the home page. Keep it small: about 640px wide and under 300 KB. Without it the tile shows the still cover.",
    }),
    defineField({
      name: "blocks",
      title: "Page content",
      type: "array",
      of: [
        defineArrayMember({ type: "imageBlock" }),
        defineArrayMember({ type: "loopVideoBlock" }),
        defineArrayMember({ type: "vimeoBlock" }),
        defineArrayMember({ type: "textBlock" }),
      ],
    }),
  ],
  preview: { select: { title: "title", subtitle: "description", media: "cover" } },
});
