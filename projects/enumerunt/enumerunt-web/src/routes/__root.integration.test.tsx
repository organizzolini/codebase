import { describe, expect, it } from "vitest";

import { Route } from "./__root";

describe("__root", () => {
  it("titles the document Enumerunt", async () => {
    const head = await Route.options.head?.({} as never);

    expect(head?.meta).toContainEqual({ title: "Enumerunt" });
  });
});
