import { describe, expect, it } from "vitest";

import { CodependixCliModule, MapCommand, MapModule } from "./index.js";

describe("codependix-cli index", () => {
  it("exports the CLI surface", () => {
    expect(CodependixCliModule).toBeDefined();
    expect(MapModule).toBeDefined();
    expect(MapCommand).toBeDefined();
  });
});
