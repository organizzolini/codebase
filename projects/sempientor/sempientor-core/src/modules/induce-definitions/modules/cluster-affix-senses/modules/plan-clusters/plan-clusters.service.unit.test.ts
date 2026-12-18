import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PlanClustersService } from "./plan-clusters.service";

describe(PlanClustersService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PlanClustersService);

    expect(instance).toBeInstanceOf(PlanClustersService);
  });

  it("induces clusters and reconciles matching stored clusters", async () => {
    const { instance } = await buildTestingModule(PlanClustersService);

    const induced = instance.induceClusters(
      [
        { position: 0, senseId: "s1", vector: [1, 0], wordId: "w1" },
        { position: 0, senseId: "s2", vector: [1, 0], wordId: "w2" },
      ],
      [
        { wordId: "w1", wordMorphemeId: "wm1" },
        { wordId: "w2", wordMorphemeId: "wm2" },
      ],
      { minimumWords: 2, threshold: 0.7 },
    );

    expect(induced.clusters).toHaveLength(1);

    const planned = instance.planClusters(
      induced.clusters,
      [
        {
          defined: true,
          id: "ms1",
          position: 0,
          wordMorphemeIds: ["wm1", "wm2"],
        },
      ],
      [
        {
          basePartOfSpeech: "adj",
          stem: "fair",
          stemWordId: null,
          wordId: "w1",
          wordMorphemeId: "wm1",
        },
        {
          basePartOfSpeech: "adj",
          stem: "kind",
          stemWordId: null,
          wordId: "w2",
          wordMorphemeId: "wm2",
        },
      ],
    );

    expect(planned).toMatchObject([
      {
        kept: { id: "ms1" },
        partsOfSpeech: ["adj"],
        position: 0,
        signature: "wm1,wm2",
      },
    ]);
  });
});
