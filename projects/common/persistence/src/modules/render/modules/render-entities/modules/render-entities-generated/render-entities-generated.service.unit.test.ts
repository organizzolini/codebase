import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { Network } from "../../../../../../../testing/fixtures/graphs/generated/network.entities";
import { Widget } from "../../../../../../../testing/fixtures/widget.entities";

import { RenderEntitiesGeneratedService } from "./render-entities-generated.service";

describe(RenderEntitiesGeneratedService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      RenderEntitiesGeneratedService,
    );

    expect(instance).toBeInstanceOf(RenderEntitiesGeneratedService);
  });

  it("returns the generated edge record only for entities with generated edges", async () => {
    const { instance } = await buildTestingModule(
      RenderEntitiesGeneratedService,
    );

    expect(instance.generatedEdge(Network)?.graph).toBe(Network);
    expect(instance.generatedEdge(Widget)).toBeUndefined();
  });
});
