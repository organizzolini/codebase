import { describe, expect, it } from "vitest";

import {
  byLastWord,
  family,
  field,
  noted,
  rows,
} from "./attribute-metadata.utilities";

describe("attribute metadata utilities", () => {
  it("builds a field from its values", () => {
    const icon = byLastWord({ Rise: "sunrise" });
    const values = [
      ...family(icon, noted(["morning rise"], { "Morning Rise": "n" }), "a"),
      ...rows([["Set", "sunset", "m"]]),
    ];

    expect(field("Lunar", ["Phase", "moon", "o"], values)).toStrictEqual({
      icon: "moon",
      name: "Phase",
      note: "o",
      section: "Lunar",
      values: [
        { icon: "sunrise", name: "Morning Rise", note: "n", section: "a" },
        { icon: "sunset", name: "Set", note: "m" },
      ],
    });
  });
});
