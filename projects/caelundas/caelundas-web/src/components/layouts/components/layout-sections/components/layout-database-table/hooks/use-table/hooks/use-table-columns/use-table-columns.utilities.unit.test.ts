import { describe, expect, it } from "vitest";

import { resolveColumns } from "./use-table-columns.utilities";

import type { EventGroupField } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

const FIELDS = [
  { id: "tag:body", label: "Body" },
] as unknown as readonly EventGroupField[];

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

  it("names a tag field by its label, and offers no column for one of its values", () => {
    expect(resolveColumns(["tag:body", "tag:body_mars"], FIELDS)).toStrictEqual(
      [{ id: "tag:body", kind: "tag", label: "Body", prefix: "body" }],
    );
  });
});
