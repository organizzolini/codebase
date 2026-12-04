import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ExecutionService, PnpmService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReleaseGroupService } from "../release-group/release-group.service";

import { PublishPackagesService } from "./publish-packages.service";

describe(PublishPackagesService, () => {
  const moduleOptions = {
    mocks: [ConfigService, ExecutionService, ReleaseGroupService, PnpmService],
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      PublishPackagesService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PublishPackagesService);
  });
});
