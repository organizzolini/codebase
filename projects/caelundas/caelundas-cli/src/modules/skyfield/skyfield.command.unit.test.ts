import { beforeAll, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SKYFIELD_SOURCE_URLS } from "./modules/skyfield-sources/skyfield-sources.constants";
import { SkyfieldCommand } from "./skyfield.command";
import { SkyfieldService } from "./skyfield.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(SkyfieldCommand, () => {
  const testingModuleOptions = { mocks: [SkyfieldService] };
  let command: SkyfieldCommand;
  let skyfieldService: DeepMocked<SkyfieldService>;

  beforeAll(async () => {
    const built = await buildTestingModule(
      SkyfieldCommand,
      testingModuleOptions,
    );

    command = built.instance;
    skyfieldService = built.mock(SkyfieldService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SkyfieldCommand,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(SkyfieldCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SkyfieldCommand, testingModuleOptions);
  });

  it("is the skyfield command", () => {
    expect(
      Reflect.getMetadata("CommandBuilder:Command:Meta", SkyfieldCommand),
    ).toMatchObject({ name: "skyfield" });
  });

  it("passes each option through as it was given", () => {
    expect(command.parseBorders("b.json")).toBe("b.json");
    expect(command.parseConstellations("c.json")).toBe("c.json");
    expect(command.parseLines("l.json")).toBe("l.json");
    expect(command.parseStars("hyg.csv")).toBe("hyg.csv");
  });

  it("ingests the four files", async () => {
    await command.run([], {
      borders: "b.json",
      constellations: "c.json",
      lines: "l.json",
      stars: "hyg.csv",
    });

    expect(skyfieldService.ingest).toHaveBeenCalledWith({
      borders: "b.json",
      constellations: "c.json",
      lines: "l.json",
      stars: "hyg.csv",
    });
  });

  it("downloads each file it is not given", async () => {
    await command.run([], { stars: "hyg.csv" });

    expect(skyfieldService.ingest).toHaveBeenLastCalledWith({
      ...SKYFIELD_SOURCE_URLS,
      stars: "hyg.csv",
    });
  });

  it("downloads all four files when given no option", async () => {
    await command.run([]);

    expect(skyfieldService.ingest).toHaveBeenLastCalledWith(
      SKYFIELD_SOURCE_URLS,
    );
  });
});
