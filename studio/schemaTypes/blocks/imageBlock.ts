import { defineField, defineType } from "sanity";

export const imageBlock = defineType({
  name: "imageBlock",
  title: "Image",
  type: "object",
  fields: [
    defineField({ name: "image", type: "image", options: { hotspot: true }, validation: (r) => r.required() }),
    defineField({ name: "alt", title: "Description (for screen readers)", type: "string" }),
  ],
  preview: { select: { title: "alt", media: "image" }, prepare: ({ title, media }) => ({ title: title || "Image", media }) },
});
