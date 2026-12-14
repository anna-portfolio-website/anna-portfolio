import { defineField, defineType } from "sanity";

export const vimeoBlock = defineType({
  name: "vimeoBlock",
  title: "Vimeo video",
  type: "object",
  fields: [
    defineField({
      name: "url",
      title: "Vimeo URL",
      type: "url",
      validation: (r) => r.required().custom((v) => (!v || /vimeo\.com\/(video\/)?\d+/.test(v) ? true : "Must be a Vimeo video link")),
    }),
    defineField({ name: "aspectRatio", title: "Aspect ratio (width ÷ height)", type: "number", initialValue: 1.78 }),
  ],
  preview: { select: { title: "url" } },
});
