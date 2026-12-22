import { describe, expect, it } from "vitest";

import { resolveColumns } from "./use-table-columns.utilities";

import type { EventGroupField } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

const FIELDS = [
  {
    id: "tag:body",
    label: "Body",
    nodes: [
      {
        id: "tag:tag-mars",
        name: "Mars",
        names: ["Planet", "Mars"],
        path: "planet_mars",
      },
    ],
  },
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

  it("names a tag root by its label, and a tag beneath one by its path", () => {
    const [root, node] = resolveColumns(["tag:body", "tag:tag-mars"], FIELDS);

    expect(root).toStrictEqual({
      id: "tag:body",
      kind: "tag",
      label: "Body",
      prefix: "body",
    });
    expect(node).toStrictEqual({
      id: "tag:tag-mars",
      kind: "tag",
      label: "Body › Planet › Mars",
      name: "Mars",
      prefix: "body_planet_mars",
    });
  });
});
