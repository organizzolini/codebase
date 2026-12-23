import { describe, expect, it } from "vitest";

import { SEARCH_CATALOG } from "../../../../query-bar.fixtures";
import { listTextOperators } from "../../move-menu.utilities";

import { isTextRule } from "./text-panel.utilities";

import type { QueryOperator } from "../../../../query-bar.types";

describe("text panel utilities", () => {
  describe(isTextRule, () => {
    it.each<[string, QueryOperator, boolean]>([
      ["title", "IS", true],
      ["title", "MATCHES", true],
      ["parity", "IS", false],
      ["parity", "CONTAINS", true],
      ["digits", "BETWEEN", false],
      ["unknown", "IS", false],
    ])("reads %s %s as text: %s", (field, operator, expected) => {
      expect(
        isTextRule({ field, operator, values: [] }, SEARCH_CATALOG.attributes),
      ).toBe(expected);
    });
  });

  describe(listTextOperators, () => {
    it("leaves IS to the filters of an attribute that has them", () => {
      expect(
        listTextOperators({
          continuous: { kind: "text", operators: ["IS", "CONTAINS"] },
          discrete: {},
          name: "Parity",
          slug: "parity",
          strips: ["filter"],
        }),
      ).toStrictEqual(["CONTAINS"]);
    });
  });
});
