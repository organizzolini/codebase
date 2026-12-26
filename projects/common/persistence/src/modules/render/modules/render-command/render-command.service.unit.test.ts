import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderService } from "../../render.service";
import { RenderEdgesService } from "../render-edges/render-edges.service";
import { RenderEntitiesService } from "../render-entities/render-entities.service";
import { RenderNodesService } from "../render-nodes/render-nodes.service";
import { RenderOptionsService } from "../render-options/render-options.service";

import { RenderCommandService } from "./render-command.service";

describe(RenderCommandService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderCommandService, {
      mocks: [
        RenderEdgesService,
        RenderEntitiesService,
        RenderNodesService,
        RenderOptionsService,
        RenderService,
      ],
    });

    expect(instance).toBeInstanceOf(RenderCommandService);
  });
});
