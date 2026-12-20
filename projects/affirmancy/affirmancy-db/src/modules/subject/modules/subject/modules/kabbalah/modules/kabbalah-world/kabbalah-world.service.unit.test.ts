import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SubjectService } from "../../../../../../subject.service";

import { KABBALAH_WORLD_SEEDS } from "./kabbalah-world.constants";
import { KabbalahWorld } from "./kabbalah-world.entities";
import { KabbalahWorldService } from "./kabbalah-world.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(KabbalahWorldService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      KabbalahWorldService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(KabbalahWorldService);
  });

  it("seeds the four worlds through the subject service", async () => {
    const { instance, mock } = await buildTestingModule(
      KabbalahWorldService,
      moduleOptions,
    );
    const entityManager = createMock<EntityManager>();

    await instance.seed(entityManager);

    expect(mock(SubjectService).seedSubjects).toHaveBeenCalledWith(
      entityManager,
      { entity: KabbalahWorld },
      KABBALAH_WORLD_SEEDS,
    );
    expect(KABBALAH_WORLD_SEEDS).toHaveLength(4);
  });

  it("loads while the subject service module is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("../../../../../../subject.service", () => ({
      SubjectService: undefined,
    }));

    const { KabbalahWorldService: LoadedKabbalahWorldService } =
      await import("./kabbalah-world.service");

    expect(LoadedKabbalahWorldService).toBeDefined();

    vi.doUnmock("../../../../../../subject.service");
    vi.resetModules();
  });
});
