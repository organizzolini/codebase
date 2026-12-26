import { describe, expect, it } from "vitest";

import { createQueryValue } from "../../../../../../../../../testing/calendar/calendar-event-query";

import { moveToEnd } from "./use-event-query-group.utilities";

const { fields } = createQueryValue();
const MARS = "body-mars";
const SUN = "body-sun";

describe("the event menu's grouping changes", () => {
  describe(moveToEnd, () => {
    const mars = `body/${MARS}`;
    const sun = `body/${SUN}`;

    it.each([
      [
        "a value in place of its field",
        { levels: ["body", "month"] },
        MARS,
        { filters: [mars], levels: ["month", "body"] },
      ],
      [
        "a value with its field's other values",
        { filters: [sun], levels: ["body", "month"] },
        MARS,
        { filters: [sun, mars], levels: ["month", "body"] },
      ],
      [
        "a value picked already, once",
        { filters: [mars, sun], levels: ["body", "month"] },
        MARS,
        { filters: [sun, mars], levels: ["month", "body"] },
      ],
      [
        "a field in place of its values",
        { filters: [mars], levels: ["body", "month"] },
        "body",
        { levels: ["month", "body"] },
      ],
    ])("moves %s to the innermost level", (_, grouping, id, moved) => {
      expect(moveToEnd(grouping, id, fields)).toStrictEqual(moved);
    });

    it("keeps another field's headings, and adds a period", () => {
      const aspect = "simple-aspect/simple-aspect";

      expect(
        moveToEnd(
          { filters: [aspect, sun], levels: ["simple-aspect", "body"] },
          MARS,
          fields,
        ),
      ).toStrictEqual({
        filters: [aspect, sun, mars],
        levels: ["simple-aspect", "body"],
      });
      expect(
        moveToEnd({ filters: [sun], levels: ["body"] }, "end-month", fields),
      ).toStrictEqual({
        filters: [sun],
        levels: ["body", "end-month"],
      });
    });
  });
});
