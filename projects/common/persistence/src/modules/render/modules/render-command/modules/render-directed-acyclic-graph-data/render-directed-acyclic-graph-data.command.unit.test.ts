import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderCommandService } from "../../render-command.service";

import { RenderDirectedAcyclicGraphDataCommand } from "./render-directed-acyclic-graph-data.command";

const MOCKS = [RenderCommandService];

describe(RenderDirectedAcyclicGraphDataCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      RenderDirectedAcyclicGraphDataCommand,
      {
        mocks: MOCKS,
      },
    );

    expect(instance).toBeInstanceOf(RenderDirectedAcyclicGraphDataCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(RenderDirectedAcyclicGraphDataCommand, {
      mocks: MOCKS,
    });
  });
});
