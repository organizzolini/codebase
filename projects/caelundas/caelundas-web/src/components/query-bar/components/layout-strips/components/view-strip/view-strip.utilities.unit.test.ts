import { describe, expect, it } from "vitest";

import { keepKinds, keepValues, toViewSearch } from "./view-strip.utilities";

describe(toViewSearch, () => {
  it("groups and sorts by the same fields, without boundaries", () => {
    const search = toViewSearch("one", [keepKinds("eclipse")], ["eclipse"]);

    expect(search.filter?.rules).toStrictEqual([
      keepValues("event-type", ["event-type_eclipse"]),
      {
        id: "view-omit-boundary",
        operator: "is_none_of",
        path: ["tag:temporality"],
        type: "rule",
        value: ["temporality_boundary"],
      },
    ]);
    expect(search.group).toStrictEqual([{ field: "tag:eclipse" }]);
    expect(search.sort).toStrictEqual([
      { direction: "asc", key: "tag", tag: "tag:eclipse" },
    ]);
  });

  it("sorts by further fields than it groups by", () => {
    const search = toViewSearch("two", [], { group: ["sign"], sort: ["body"] });

    expect(search.group).toStrictEqual([{ field: "tag:sign" }]);
    expect(search.sort).toStrictEqual([
      { direction: "asc", key: "tag", tag: "tag:body" },
    ]);
  });
});
