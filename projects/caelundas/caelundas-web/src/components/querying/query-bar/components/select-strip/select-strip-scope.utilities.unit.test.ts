import { describe, expect, it } from "vitest";

import {
  getSelectedColumnIds,
  toEventSelectInput,
} from "./select-strip-scope.utilities";

describe("column scope utilities", () => {
  describe(getSelectedColumnIds, () => {
    it("is the columns the link names, else the defaults", () => {
      expect(getSelectedColumnIds(["end"])).toStrictEqual(["end"]);
      expect(getSelectedColumnIds(undefined)).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
      expect(getSelectedColumnIds([])).toStrictEqual(["name", "start", "end"]);
    });
  });

  describe(toEventSelectInput, () => {
    it("splits the columns shown into event columns and tags", () => {
      expect(
        toEventSelectInput(["name", "tag:body", "venus", "duration"], false),
      ).toStrictEqual({
        columns: ["name", "duration"],
        tags: ["tag:body", "venus"],
      });
    });

    it("selects the default columns and no tag when the link names none", () => {
      expect(toEventSelectInput(undefined, false)).toStrictEqual({
        columns: ["name", "start", "end"],
        tags: [],
      });
    });

    it("leaves the tags whole when colors are on, which read them", () => {
      expect(toEventSelectInput(["name", "tag:body"], true)).toStrictEqual({
        columns: ["name"],
      });
    });
  });
});
