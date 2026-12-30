import type { LibraryTextRow } from "../src/components/library-page/library-page.types";

/** A text row with a title and, optionally, children. */
export function row(title: string, childCount = 0): LibraryTextRow {
  return {
    childCount,
    matches: [],
    text: {
      collection: null,
      edition: null,
      editors: null,
      findSpot: null,
      id: title,
      inscriptionType: null,
      lineCount: null,
      material: null,
      province: null,
      slug: title.toLowerCase().replaceAll(" ", "-"),
      title,
      type: "text",
      wordCount: null,
    },
  };
}
