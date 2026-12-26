import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderCommandService } from "../../render-command.service";

import { RenderGraphDataCommand } from "./render-graph-data.command";

const MOCKS = [RenderCommandService];

describe(RenderGraphDataCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderGraphDataCommand, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(RenderGraphDataCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(RenderGraphDataCommand, { mocks: MOCKS });
  });
});
