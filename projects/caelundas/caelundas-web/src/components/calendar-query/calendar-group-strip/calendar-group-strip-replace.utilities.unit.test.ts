import { describe, expect, it } from "vitest";

import { replaceGroupRun } from "./calendar-group-strip-replace.utilities";
import { ALL_TAGS_FIELD } from "./components/event-group-model/event-group-fields.constants";
import { createEventGroupFields } from "./components/event-group-model/event-group-fields.utilities";

import type { EventGroupLevel } from "./components/event-group-model/event-groups.types";

const FIELDS = createEventGroupFields([
  {
    id: "type",
    name: "Type",
    values: [
      { count: 2, depth: 1, id: "aspect", name: "Aspect", path: "Aspect" },
      {
        count: 1,
        depth: 2,
        id: "major",
        name: "Major Aspect",
        path: "Aspect / Major Aspect",
      },
      { count: 1, depth: 1, id: "ingress", name: "Ingress", path: "Ingress" },
    ],
  },
]);
const DAY: EventGroupLevel = { field: "day" };
const WEEKDAY: EventGroupLevel = { field: "weekday" };
const IN_ASPECT: EventGroupLevel = { field: "tag:type", parent: "aspect" };

describe(replaceGroupRun, () => {
  it("puts the picked facet in the chip's place", () => {
    expect(
      replaceGroupRun("day", {
        fields: FIELDS,
        grouping: [IN_ASPECT],
        levels: [0],
      }),
    ).toStrictEqual([DAY]);
  });

  it("moves a facet another chip holds, leaving no copy", () => {
    expect(
      replaceGroupRun("day", {
        fields: FIELDS,
        grouping: [DAY, IN_ASPECT],
        levels: [1],
      }),
    ).toStrictEqual([DAY]);
    expect(
      replaceGroupRun("day", {
        fields: FIELDS,
        grouping: [IN_ASPECT, DAY],
        levels: [0],
      }),
    ).toStrictEqual([DAY]);
  });

  it("replaces only the chip's levels, keeping the others in order", () => {
    expect(
      replaceGroupRun("day", {
        fields: FIELDS,
        grouping: [IN_ASPECT, WEEKDAY],
        levels: [0],
      }),
    ).toStrictEqual([DAY, WEEKDAY]);
  });

  it("means the default for the Tag row", () => {
    expect(
      replaceGroupRun(ALL_TAGS_FIELD, {
        fields: FIELDS,
        grouping: [DAY],
        levels: [0],
      }),
    ).toStrictEqual([]);
  });

  it("leaves the grouping when the row picked names no level", () => {
    expect(
      replaceGroupRun("nonsense", {
        fields: FIELDS,
        grouping: [DAY],
        levels: [0],
      }),
    ).toStrictEqual([DAY]);
  });
});
