import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../../query-bar.fixtures";

import {
  toFilterFacet,
  toGroupFacet,
  toNotFacet,
  toRangeFacet,
} from "./filter-node.utilities";

import type { QueryFilterNode } from "../../../../query-bar.types";
import type { FilterContext, FilterSite } from "../../filter-strip.types";
import type { Mock } from "vitest";

/** What the function an edit was given makes of a found node. */
function applyEdit(
  edit: Mock<FilterContext["edit"]>,
  found: QueryFilterNode,
): QueryFilterNode | undefined {
  return edit.mock.lastCall?.[1](found);
}

/** A site whose edits are recorded, applied to a found node when one is given. */
function siteAt(
  path: readonly number[],
  parentIsNot = false,
): { edit: Mock<FilterContext["edit"]>; site: FilterSite } {
  const edit = vi.fn<FilterContext["edit"]>();

  return {
    edit,
    site: {
      context: {
        catalog: CATALOG,
        edit,
        menu: {
          items: [],
          multiple: false,
          onValueChange: () => {},
          value: [],
        },
      },
      parentIsNot,
      path,
    },
  };
}

describe("filter-node utilities", () => {
  describe(toFilterFacet, () => {
    it("names a filter by its catalog entry, else by its slug", () => {
      const { site } = siteAt([0]);

      expect(toFilterFacet("parity/even", site).label).toBe("Even");
      expect(toFilterFacet("parity/other", site).label).toBe("parity/other");
      expect(toFilterFacet("missing", site).label).toBe("missing");
    });

    it("offers NOT and remove, and only remove for a root or a NOT's child", () => {
      const labels = (facet: ReturnType<typeof toFilterFacet>): string[] =>
        (facet.segments ?? []).map((segment) => segment.label);

      expect(
        labels(toFilterFacet("parity/even", siteAt([0]).site)),
      ).toStrictEqual(["NOT", "×"]);
      expect(
        labels(toFilterFacet("parity/even", siteAt([]).site)),
      ).toStrictEqual(["×"]);
      expect(
        labels(toFilterFacet("parity/even", siteAt([0, 0], true).site)),
      ).toStrictEqual(["×"]);
    });

    it("negates and removes the node at its path", () => {
      const { edit, site } = siteAt([1]);
      const [negate, remove] =
        toFilterFacet("parity/even", site).segments ?? [];

      negate?.onPress?.();

      expect(applyEdit(edit, { filter: "parity/even" })).toStrictEqual({
        not: { filter: "parity/even" },
      });

      remove?.onPress?.();

      expect(applyEdit(edit, { filter: "parity/even" })).toBeUndefined();
      expect(edit).toHaveBeenLastCalledWith([1], expect.any(Function));
    });
  });

  describe(toGroupFacet, () => {
    it("switches between AND and OR, and leaves a leaf as it is", () => {
      const { edit, site } = siteAt([]);
      const facet = toGroupFacet({ and: [] }, site);

      facet.onPress?.();

      expect(facet.title).toBe("Switch to OR");
      expect(applyEdit(edit, { and: [] })).toStrictEqual({ or: [] });
      expect(applyEdit(edit, { or: [] })).toStrictEqual({ and: [] });
      expect(applyEdit(edit, { filter: "a/b" })).toStrictEqual({
        filter: "a/b",
      });
      expect(toGroupFacet({ or: [] }, site).title).toBe("Switch to AND");
    });

    it("adds what the add menu picks, and ignores what it does not know", () => {
      const { edit, site } = siteAt([0]);
      const add = toGroupFacet({ or: [] }, site).segments?.[0]?.menu;

      add?.onValueChange(["group:parity"]);
      add?.onValueChange([]);

      expect(edit).not.toHaveBeenCalled();

      add?.onValueChange(["filter:parity/odd"]);

      expect(applyEdit(edit, { or: [] })).toStrictEqual({
        or: [{ filter: "parity/odd" }],
      });
    });
  });

  describe(toNotFacet, () => {
    it("unwraps a NOT, and leaves anything else", () => {
      const { edit, site } = siteAt([2]);

      toNotFacet(site).onPress?.();

      expect(applyEdit(edit, { not: { filter: "a/b" } })).toStrictEqual({
        filter: "a/b",
      });
      expect(applyEdit(edit, { filter: "a/b" })).toStrictEqual({
        filter: "a/b",
      });
    });
  });

  describe(toRangeFacet, () => {
    it("names the range by its field, else the field's slug", () => {
      const { site } = siteAt([0]);

      expect(toRangeFacet({ field: "digits" }, site).label).toBe("Digits");
      expect(toRangeFacet({ field: "unknown" }, site).label).toBe("unknown");
    });
  });
});
