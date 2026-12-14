import { defineField, defineType } from "sanity";

export const textBlock = defineType({
  name: "textBlock",
  title: "Text",
  type: "object",
  fields: [defineField({ name: "body", type: "richText" })],
  preview: {
    select: { body: "body" },
    prepare: ({ body }) => ({
      title: (body?.[0]?.children ?? []).map((c: { text?: string }) => c.text ?? "").join("").slice(0, 80) || "Text",
    }),
  },
});
