import { describe, expect, it } from "vitest";

import { toPageChange, toPageSizeChange } from "./use-paging.utilities";

describe("use-paging utilities", () => {
  describe(toPageChange, () => {
    it("leaves the first page to the default", () => {
      expect(toPageChange(1)).toStrictEqual({ page: undefined });
      expect(toPageChange(3)).toStrictEqual({ page: 3 });
    });
  });

  describe(toPageSizeChange, () => {
    it("starts over at the first page", () => {
      expect(toPageSizeChange(500)).toStrictEqual({
        page: undefined,
        "page.size": 500,
      });
    });
  });
});
