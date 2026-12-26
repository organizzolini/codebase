import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderEntitiesService } from "../render-entities/render-entities.service";
import { RenderOptionsService } from "../render-options/render-options.service";

import { RenderCommandService } from "./render-command.service";

describe(RenderCommandService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderCommandService, {
      mocks: [RenderEntitiesService, RenderOptionsService],
    });

    expect(instance).toBeInstanceOf(RenderCommandService);
  });
});
