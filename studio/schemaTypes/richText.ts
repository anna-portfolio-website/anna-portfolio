import { defineArrayMember, defineType } from "sanity";

/** Text used in project pages and the About page: paragraphs, headings, plain lists, bold, links. */
export const richText = defineType({
  name: "richText",
  title: "Text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        { title: "Heading", value: "h3" },
        { title: "Large", value: "large" },
      ],
      lists: [{ title: "List", value: "bullet" }],
      marks: {
        decorators: [{ title: "Bold", value: "strong" }],
        annotations: [
          {
            name: "link",
            type: "object",
            title: "Link",
            fields: [{ name: "href", type: "url", title: "URL", validation: (r) => r.uri({ scheme: ["http", "https", "mailto"] }) }],
          },
        ],
      },
    }),
  ],
});
