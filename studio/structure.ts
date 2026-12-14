import type { StructureResolver } from "sanity/structure";

export const SINGLETONS = new Set(["about", "siteSettings"]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      // Sorted by the `order` field: change it to rearrange the site menu.
      S.listItem()
        .title("Projects")
        .schemaType("project")
        .child(S.documentTypeList("project").title("Projects").defaultOrdering([{ field: "order", direction: "asc" }])),
      S.divider(),
      S.listItem().title("About page").id("about").child(S.document().schemaType("about").documentId("about")),
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
    ]);
