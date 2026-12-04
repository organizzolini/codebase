import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReleaseGroupService } from "../release-group/release-group.service";

import { LinkPackagesService } from "./link-packages.service";

describe(LinkPackagesService, () => {
  const moduleOptions = {
    mocks: [ConfigService, ExecutionService, ReleaseGroupService],
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      LinkPackagesService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(LinkPackagesService);
  });
});
