import { describe, expect, it } from "vitest";

import { PaginationArguments } from "./pagination-arguments.entities";

describe("pagination arguments entities suite", () => {
  it("constructs pagination arguments", () => {
    expect.hasAssertions();

    const pagination = new PaginationArguments();
    pagination.after = "c1";
    pagination.before = "c0";
    pagination.first = 10;
    pagination.last = 5;

    expect(pagination.after).toBe("c1");
    expect(pagination.before).toBe("c0");
    expect(pagination.first).toBe(10);
    expect(pagination.last).toBe(5);
  });
});
