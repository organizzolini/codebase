import { describe, expect, it } from "vitest";

import { toSortChange } from "./use-sorting.utilities";

describe(toSortChange, () => {
  it("drops an empty list, the default standing for none, and starts over at the first page", () => {
    expect(toSortChange([])).toStrictEqual({
      page: undefined,
      sort: undefined,
    });
    expect(toSortChange(undefined)).toStrictEqual({
      page: undefined,
      sort: undefined,
    });
  });

  it("keeps the sorts it is given", () => {
    const sort = [{ direction: "asc", key: "name" }] as const;

    expect(toSortChange(sort)).toStrictEqual({ page: undefined, sort });
  });
});
