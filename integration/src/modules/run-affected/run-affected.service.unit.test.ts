import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ShareCacheHitsService } from "./modules/share-cache-hits/share-cache-hits.service";
import { TargetGroupsService } from "./modules/target-groups/target-groups.service";
import { RunAffectedService } from "./run-affected.service";

describe(RunAffectedService, () => {
  const moduleOptions = {
    mocks: [
      ConfigService,
      ExecutionService,
      ShareCacheHitsService,
      TargetGroupsService,
    ],
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      RunAffectedService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(RunAffectedService);
  });
});
