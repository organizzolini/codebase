import { describe, expect, it } from "vitest";

import { quotePostgresTable } from "./postgresql-truncate.utilities";

describe("postgres truncate utilities", () => {
  describe(quotePostgresTable, () => {
    it.each([
      ["fixture.widgets", '"fixture"."widgets"'],
      ['odd"schema.Mixed Case', '"odd""schema"."Mixed Case"'],
      ["archive.notes.extra", '"archive"."notes.extra"'],
    ])("quotes %s as %s", (table, quoted) => {
      expect(quotePostgresTable(table)).toBe(quoted);
    });
  });
});
