import { describe, expect, it } from "vitest";

import {
  findPicks,
  toggleOption,
  toOptionGroups,
} from "./option-groups.utilities";

import type { QueryState } from "../../../../../../query-bar.types";

// 🔐 Private Constants

const GROUP = {
  field: "shade",
  name: "Shade",
  options: [
    { name: "Dark", slug: "dark" },
    { name: "Light", slug: "light" },
  ],
};
const EMPTY: QueryState = { display: [], layout: "table" };

describe("option groups", () => {
  describe(toOptionGroups, () => {
    it("leaves out a step with no ranges", () => {
      expect(
        toOptionGroups({
          groupingSteps: [{ buckets: [], name: "None", slug: "none" }],
          isDisabled: false,
          isFilteringRequired: false,
          name: "Size",
          note: "",
          slug: "size",
        }),
      ).toStrictEqual([]);
    });
  });

  describe(toggleOption, () => {
    it("writes in the options' order, and finds its own or alone", () => {
      const own = { either: "a", field: "shade" };
      const first = toggleOption(EMPTY, {
        either: "a",
        group: GROUP,
        rule: undefined,
        slug: "light",
      });
      const both = toggleOption(first, {
        either: "a",
        group: GROUP,
        rule: findPicks(first, own),
        slug: "dark",
      });

      expect(findPicks(both, own)?.values).toStrictEqual(["dark", "light"]);
      expect(
        findPicks(both, { either: undefined, field: "shade" }),
      ).toBeUndefined();
    });
  });
});
