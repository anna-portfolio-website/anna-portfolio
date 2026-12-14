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
    defineField({ name: "order", title: "Menu order", type: "number", description: "Lower comes first." }),
    defineField({
      name: "cover",
      title: "Cover (still image)",
      type: "image",
      options: { hotspot: true },
      description: "Shown in the menu. Add a cover video below to animate it.",
    }),
    defineField({ name: "coverVideo", title: "Cover video (optional)", type: "file", options: { accept: "video/mp4" } }),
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
  orderings: [{ title: "Menu order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "description", media: "cover" } },
});
