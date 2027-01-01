import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReleaseGroupService } from "../release-group/release-group.service";

import { TagPackagesService } from "./tag-packages.service";

describe(TagPackagesService, () => {
  const moduleOptions = {
    mocks: [ConfigService, ExecutionService, ReleaseGroupService],
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      TagPackagesService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(TagPackagesService);
  });
});
