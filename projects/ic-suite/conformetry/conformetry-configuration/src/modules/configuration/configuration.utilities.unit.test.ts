import { describe, expect, it } from "vitest";

import * as utilities from "./configuration.utilities";

const { describeInputs } = utilities;

describe("configuration", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });

  describe("describeInputs", () => {
    it("lists a plain input as required and keeps its fragment", () => {
      expect(describeInputs({ name: { type: "string" } })).toStrictEqual({
        optionalNames: [],
        properties: { name: { type: "string" } },
        requiredNames: ["name"],
      });
    });

    it("lists an optional input apart and strips the marker from its fragment", () => {
      expect(
        describeInputs({
          name: { type: "string" },
          parent: { optional: true, type: "string" },
        }),
      ).toStrictEqual({
        optionalNames: ["parent"],
        properties: { name: { type: "string" }, parent: { type: "string" } },
        requiredNames: ["name"],
      });
    });

    it("reads only a literal true as optional", () => {
      expect(
        describeInputs({ name: { optional: "yes", type: "string" } })
          .requiredNames,
      ).toStrictEqual(["name"]);
    });
  });
});
