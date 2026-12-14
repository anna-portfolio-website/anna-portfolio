import { defineArrayMember, defineField, defineType } from "sanity";

export const about = defineType({
  name: "about",
  title: "About page",
  type: "document",
  fields: [
    defineField({ name: "intro", type: "richText" }),
    defineField({ name: "avatar", type: "image", options: { hotspot: true } }),
    defineField({
      name: "clients",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "client",
          fields: [
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "logo", type: "image", description: "SVG preferred, white on transparent." }),
            defineField({ name: "height", title: "Logo height (px)", type: "number", initialValue: 32 }),
          ],
          preview: { select: { title: "name", media: "logo" } },
        }),
      ],
    }),
    defineField({
      name: "awards",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "award",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "url", type: "url" }),
            defineField({ name: "logo", type: "image" }),
            defineField({ name: "logoWidth", title: "Logo width (px)", type: "number", initialValue: 16 }),
          ],
          preview: { select: { title: "title", media: "logo" } },
        }),
      ],
    }),
    defineField({ name: "contact", type: "richText" }),
    defineField({ name: "seoDescription", title: "Search engine description", type: "text", rows: 2 }),
  ],
  preview: { prepare: () => ({ title: "About page" }) },
});
