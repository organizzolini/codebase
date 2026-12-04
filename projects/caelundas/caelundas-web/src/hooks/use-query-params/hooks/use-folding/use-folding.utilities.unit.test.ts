import { describe, expect, it } from "vitest";

import { toFoldChange } from "./use-folding.utilities";

describe(toFoldChange, () => {
  it("leaves the key out when no strip is folded", () => {
    expect(toFoldChange(undefined)).toStrictEqual({ fold: undefined });
    expect(toFoldChange("")).toStrictEqual({ fold: undefined });
    expect(toFoldChange("select")).toStrictEqual({ fold: "select" });
  });
});
