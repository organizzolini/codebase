import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ExecutionService, GitService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundBaseToPushService } from "./bound-base-to-push.service";

describe(BoundBaseToPushService, () => {
  const moduleOptions = {
    mocks: [ConfigService, ExecutionService, GitService],
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      BoundBaseToPushService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(BoundBaseToPushService);
  });
});
