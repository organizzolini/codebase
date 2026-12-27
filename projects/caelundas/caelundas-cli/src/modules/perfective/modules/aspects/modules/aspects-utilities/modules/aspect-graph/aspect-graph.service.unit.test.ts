import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AspectGraphService } from "./aspect-graph.service";

describe(AspectGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(AspectGraphService);

    expect(instance).toBeInstanceOf(AspectGraphService);
  });

  it("finds each three bodies joined pairwise once, in canonical order", () => {
    const service = new AspectGraphService();

    expect(
      service.findTriangles([
        { aspect: "trine", bodies: ["mars", "sun"] },
        { aspect: "trine", bodies: ["moon", "mars"] },
        { aspect: "trine", bodies: ["sun", "moon"] },
        { aspect: "trine", bodies: ["venus", "sun"] },
        { aspect: "trine", bodies: ["venus", "mars"] },
      ]),
    ).toStrictEqual([
      ["mars", "moon", "sun"],
      ["mars", "sun", "venus"],
    ]);
  });

  it("finds no triangle in a chain with an open end", () => {
    const service = new AspectGraphService();

    expect(
      service.findTriangles([
        { aspect: "trine", bodies: ["sun", "moon"] },
        { aspect: "trine", bodies: ["moon", "mars"] },
      ]),
    ).toStrictEqual([]);
  });
});
