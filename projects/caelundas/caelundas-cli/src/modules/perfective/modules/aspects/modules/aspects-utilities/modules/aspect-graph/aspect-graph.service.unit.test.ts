import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AspectGraphService } from "./aspect-graph.service";

describe(AspectGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AspectGraphService);

    expect(instance).toBeInstanceOf(AspectGraphService);
  });

  it("keeps only the combinations holding both bodies of a changed aspect", () => {
    const service = new AspectGraphService();

    expect(
      service.keepChangedCombinations({
        combinations: [
          ["sun", "moon", "mars"],
          ["sun", "moon", "venus"],
          ["moon", "venus", "mars"],
        ],
        currentAspectBodies: [
          { aspect: "trine", bodies: ["sun", "moon"] },
          { aspect: "trine", bodies: ["venus", "mars"] },
        ],
        previousAspectBodies: [{ aspect: "trine", bodies: ["moon", "sun"] }],
      }),
    ).toStrictEqual([["moon", "venus", "mars"]]);
  });
});
