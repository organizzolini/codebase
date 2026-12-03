import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NightSkyService } from "../night-sky/night-sky.service";

import { SkyfieldService } from "./skyfield.service";

describe(SkyfieldService, () => {
  const testingModuleOptions = { mocks: [NightSkyService] };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SkyfieldService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(SkyfieldService);
  });

  it("builds the sky the night sky service builds", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      SkyfieldService,
      testingModuleOptions,
    );
    const input = { height: 600, width: 800 };
    const sky = { measurements: {}, svg: "<svg/>" };

    mock(NightSkyService).build.mockReturnValue(sky as never);

    expect(instance.build(input)).toBe(sky);
    expect(mock(NightSkyService).build).toHaveBeenCalledWith(input);
  });
});
