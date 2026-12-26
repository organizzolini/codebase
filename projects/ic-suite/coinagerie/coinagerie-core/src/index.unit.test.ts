import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("coinagerie-core index", () => {
  it("exports the run module, its service, and its formats", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      ["COLLECT_FORMATS", "RunModule", "RunService"].toSorted(),
    );
  });
});
