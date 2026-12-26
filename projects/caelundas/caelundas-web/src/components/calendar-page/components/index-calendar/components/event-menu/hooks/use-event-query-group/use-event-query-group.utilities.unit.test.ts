import { describe, expect, it } from "vitest";

import { moveToEnd } from "./use-event-query-group.utilities";

describe("the event menu's grouping changes", () => {
  describe(moveToEnd, () => {
    it.each([
      ["appends a new level", ["body"], "end-month", ["body", "end-month"]],
      [
        "moves a level already grouped",
        ["body", "month"],
        "body",
        ["month", "body"],
      ],
    ])("%s", (_, levels, id, moved) => {
      expect(moveToEnd({ levels }, id)).toStrictEqual({ levels: moved });
    });
  });
});
