import { describe, expect, it } from "vitest";

import { createQueryValue } from "../../../../../../../../../testing/calendar/calendar-event-query";

import { moveToEnd } from "./use-event-query-group.utilities";

const { fields } = createQueryValue();
const MARS = "body-mars";
const SUN = "body-sun";

describe("the event menu's grouping changes", () => {
  describe(moveToEnd, () => {
    it.each([
      ["a value in place of its field", [["body"], ["month"]], MARS, [MARS]],
      [
        "a value with its field's other values",
        [[SUN], ["month"]],
        MARS,
        [SUN, MARS],
      ],
      [
        "a value picked already, once",
        [[MARS, SUN], ["month"]],
        MARS,
        [SUN, MARS],
      ],
      ["a field in place of its values", [[MARS], ["month"]], "body", ["body"]],
    ])("moves %s to the innermost level", (_, grouping, id, innermost) => {
      expect(moveToEnd(grouping, id, fields)).toStrictEqual([
        ["month"],
        innermost,
      ]);
    });

    it("keeps the other slugs of a level a pick leaves, and adds a period", () => {
      expect(moveToEnd([[SUN, "simple-aspect"]], MARS, fields)).toStrictEqual([
        ["simple-aspect"],
        [SUN, MARS],
      ]);
      expect(moveToEnd([[SUN]], "end-month", fields)).toStrictEqual([
        [SUN],
        ["end-month"],
      ]);
    });
  });
});
