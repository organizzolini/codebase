import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { enumerransApi } from "../../../../../testing/api/enumerrans-api";
import { serveGraphqlApi } from "../../../../../testing/api/graphql-api";
import { LevelDocument } from "../../../../graphql/generated/operations";

import { readGroupFilters, toFilterSlug } from "./use-group-filters.utilities";

describe("use-group-filters utilities", () => {
  describe(readGroupFilters, () => {
    it("throws rather than truncate a group it cannot read whole", async () => {
      serveGraphqlApi(
        enumerransApi.query(LevelDocument, () =>
          HttpResponse.json({
            data: {
              level: {
                headings: [],
                pageInfo: { page: 1, size: 100, total: 5 },
              },
            },
          }),
        ),
      );

      await expect(readGroupFilters("parity")).rejects.toThrow(
        "The group parity holds more filters than can be read.",
      );
    });
  });

  describe(toFilterSlug, () => {
    it("takes what follows the first slash of the group's reference", () => {
      expect(toFilterSlug("size", "size/very-large")).toBe("very-large");
      expect(toFilterSlug("size", "size/a/b")).toBe("a/b");
    });

    it("throws for a reference of another group", () => {
      expect(() => toFilterSlug("size", "parity/even")).toThrow(
        "The filter parity/even is not one of size.",
      );
    });

    it("throws for a reference that names no slug", () => {
      expect(() => toFilterSlug("size", "size")).toThrow(
        "The filter size is not one of size.",
      );
    });
  });
});
