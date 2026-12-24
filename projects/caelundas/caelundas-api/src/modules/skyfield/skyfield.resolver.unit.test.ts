import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldSkyService } from "./modules/skyfield-sky/skyfield-sky.service";
import { SkyfieldResolver } from "./skyfield.resolver";

const findSkyfield = vi.fn<() => string>().mockReturnValue("the sky");

const providers = [{ provide: SkyfieldSkyService, useValue: { findSkyfield } }];

describe(SkyfieldResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldResolver, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldResolver);
  });

  it("answers the query with the service's sky", async () => {
    const { instance } = await buildTestingModule(SkyfieldResolver, {
      providers,
    });

    expect(instance.skyfield({ signPie: true })).toBe("the sky");
    expect(findSkyfield).toHaveBeenCalledWith({ signPie: true });
  });
});
