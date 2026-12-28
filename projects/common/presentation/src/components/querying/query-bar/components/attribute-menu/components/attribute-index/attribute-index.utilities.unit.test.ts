import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";

import { expandLevels } from "./attribute-index.utilities";

describe("attribute index", () => {
  describe(expandLevels, () => {
    it("stands a root for its groupable attributes, once each, in order", () => {
      expect(
        expandLevels(SAMPLE_ATTRIBUTES, [
          "color",
          "look",
          "record",
          "weight-by-hundred",
        ]),
      ).toStrictEqual([
        "color",
        "shape",
        "finish",
        "weight-by-ten",
        "kind",
        "texture",
        "weight-by-hundred",
      ]);
    });

    it("stands a root for its sortable attributes in a sort, once each", () => {
      expect(
        expandLevels(SAMPLE_ATTRIBUTES, ["color", "look", "record"], "sort"),
      ).toStrictEqual([
        "color",
        "shape",
        "finish",
        "weight",
        "label",
        "texture",
      ]);
    });
  });
});
