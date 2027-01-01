import { describe, expect, it } from "vitest";

import { findColumn, resolveColumns } from "./use-table.utilities";

import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

const FIELDS = [
  { id: "body", label: "Body" },
] as unknown as readonly EventGroupField[];

describe("use-table utilities", () => {
  describe(findColumn, () => {
    it("finds a base column and nothing for an unknown id", () => {
      expect(findColumn("name", [])?.kind).toBe("name");
      expect(findColumn("nowhere", [])).toBeUndefined();
    });
  });

  describe(resolveColumns, () => {
    it("gives the default columns for none, or an empty list", () => {
      expect(resolveColumns(undefined, []).map(({ id }) => id)).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
      expect(resolveColumns([], []).map(({ id }) => id)).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
    });

    it("keeps the order of the ids, leaves out the unknown and names each column once", () => {
      expect(
        resolveColumns(["duration", "nowhere", "name", "duration"], []).map(
          ({ id }) => id,
        ),
      ).toStrictEqual(["duration", "name"]);
    });

    it("names an attribute field by its label, and offers no column for one of its values", () => {
      expect(resolveColumns(["body", "body-mars"], FIELDS)).toStrictEqual([
        { id: "body", kind: "attribute", label: "Body", prefix: "body" },
      ]);
    });
  });
});
