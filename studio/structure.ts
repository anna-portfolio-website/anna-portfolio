import type { StructureResolver } from "sanity/structure";

export const SINGLETONS = new Set(["menu", "about", "siteSettings"]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem().title("Menu").id("menu").child(S.document().schemaType("menu").documentId("menu").title("Menu")),
      S.divider(),
      S.listItem()
        .title("Projects")
        .schemaType("project")
        .child(S.documentTypeList("project").title("Projects").defaultOrdering([{ field: "title", direction: "asc" }])),
      S.divider(),
      S.listItem().title("About page").id("about").child(S.document().schemaType("about").documentId("about")),
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
    ]);
