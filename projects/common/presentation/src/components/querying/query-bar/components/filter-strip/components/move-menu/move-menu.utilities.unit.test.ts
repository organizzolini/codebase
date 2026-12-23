import { describe, expect, it } from "vitest";

import { listTextOperators } from "./move-menu.utilities";

describe("move menu utilities", () => {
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
