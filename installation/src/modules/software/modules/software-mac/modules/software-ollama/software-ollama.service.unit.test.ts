import { describe, expect, it } from "vitest";

import { ExecutionService, SupervisorService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SoftwareBrewService } from "../../../software-brew/software-brew.service";

import { SoftwareOllamaService } from "./software-ollama.service";

describe(SoftwareOllamaService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SoftwareOllamaService, {
      mocks: [ExecutionService, SupervisorService, SoftwareBrewService],
    });

    expect(instance).toBeInstanceOf(SoftwareOllamaService);
  });
});
