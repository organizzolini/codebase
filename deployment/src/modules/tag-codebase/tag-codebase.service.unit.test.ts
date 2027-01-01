import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LandReleaseService } from "../land-commit/modules/land-release/land-release.service";
import { ReleaseGroupService } from "../release-group/release-group.service";

import { SemanticReleaseService } from "./modules/semantic-release/semantic-release.service";
import { TagCodebaseService } from "./tag-codebase.service";

describe(TagCodebaseService, () => {
  const moduleOptions = {
    mocks: [
      ConfigService,
      ExecutionService,
      LandReleaseService,
      ReleaseGroupService,
      SemanticReleaseService,
    ],
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TagCodebaseService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(TagCodebaseService);
  });
});
