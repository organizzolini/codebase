import { describe, expect, it } from "vitest";

import { createAllPickModel } from "./query-cascader-all.utilities";

import type { CascaderNode } from "@codebase/presentation";

const TREE: CascaderNode[] = [
  {
    children: [
      {
        children: [{ label: "Jupiter", value: "jupiter" }],
        label: "Inner",
        value: "inner",
      },
      { label: "Neptune", value: "neptune" },
    ],
    label: "Planet",
    value: "planet",
  },
];
const model = (value: string[]): ReturnType<typeof createAllPickModel> =>
  createAllPickModel(TREE, {
    canPick: (node) => node.value !== "planet",
    value,
  });

describe(createAllPickModel, () => {
  it("ticks every row beneath a branch pressed, branches among them, never the branch", () => {
    expect(model([]).settle(["planet"])).toStrictEqual([
      "inner",
      "jupiter",
      "neptune",
    ]);
  });

  it("shows a branch ticked while every row beneath it is, and one picked on its own as it is", () => {
    expect(model(["inner", "jupiter", "neptune"]).shown).toContain("planet");
    expect(model(["inner"]).shown).toStrictEqual(["inner"]);
  });

  it("clears the branch and every row beneath it when its box is cleared", () => {
    expect(
      model(["inner", "jupiter", "neptune"]).settle([
        "inner",
        "jupiter",
        "neptune",
      ]),
    ).toStrictEqual([]);
  });

  it("clears a picked branch with the rows beneath it, and only a row alone when it is cleared", () => {
    expect(model(["inner", "jupiter"]).settle(["jupiter"])).toStrictEqual([]);
    expect(model(["inner", "jupiter"]).settle(["inner"])).toStrictEqual([
      "inner",
    ]);
  });

  it("keeps an intermediate picked while a row beneath it is cleared", () => {
    expect(
      model(["inner", "jupiter", "neptune"]).settle([
        "inner",
        "neptune",
        "planet",
      ]),
    ).toStrictEqual(["inner", "neptune"]);
  });
});
