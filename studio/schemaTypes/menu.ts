import { defineArrayMember, defineField, defineType } from "sanity";

/** The site menu: drag to reorder. Projects not listed here are hidden from the menu (their pages still exist). */
export const menu = defineType({
  name: "menu",
  title: "Menu",
  type: "document",
  fields: [
    defineField({
      name: "projects",
      title: "Projects in the menu",
      description: "Drag to reorder. Remove a project to hide it from the menu.",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "project" }] })],
      validation: (r) => r.unique(),
    }),
  ],
  preview: { prepare: () => ({ title: "Menu" }) },
});
