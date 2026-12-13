import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DEFAULT_SEQUENCE_CAPS, GROUPS, TAGS } from "@codebase/enumerunt-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersIngestService } from "../numbers/numbers-ingest.service";

import { FiltersIngestService } from "./filters-ingest.service";

import type { CatalogIds, IngestedNumber } from "../../ingest.types";
import type { EntityManager } from "typeorm";

const catalogIds: CatalogIds = {
  groups: new Map(GROUPS.map(({ slug }) => [slug, `${slug}-id`])),
  tags: new Map(TAGS.map(({ slug }) => [slug, `${slug}-id`])),
};

const twelveNumbers = async (): Promise<readonly IngestedNumber[]> => {
  const built = await buildTestingModule(NumbersIngestService);

  return built.instance.compute(12, DEFAULT_SEQUENCE_CAPS).numbers;
};

describe(FiltersIngestService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FiltersIngestService);

    expect(instance).toBeInstanceOf(FiltersIngestService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(FiltersIngestService);
  });

  it("empties the filters, then inserts each with its bitmap built in the database", async () => {
    const { instance } = await buildTestingModule(FiltersIngestService);
    const numbers = await twelveNumbers();
    const manager = createMock<EntityManager>();

    await instance.write(manager, numbers, catalogIds);

    expect(manager.query).toHaveBeenCalledWith("truncate filters");
    expect(manager.query).toHaveBeenCalledWith(
      expect.stringContaining("rb_build($8::int[])"),
      expect.any(Array),
    );
  });

  it("leaves a tag filter's tag id null when the catalog has no tag row for it", async () => {
    const { instance } = await buildTestingModule(FiltersIngestService);
    const numbers = await twelveNumbers();
    const manager = createMock<EntityManager>();

    await instance.write(manager, numbers, {
      groups: catalogIds.groups,
      tags: new Map(),
    });

    expect(manager.query).toHaveBeenCalledWith(
      expect.stringContaining("insert into filters"),
      expect.arrayContaining([null]),
    );
  });

  it("rejects a group the catalog has no row for", async () => {
    const { instance } = await buildTestingModule(FiltersIngestService);
    const manager = createMock<EntityManager>();

    await expect(
      instance.write(manager, [], { groups: new Map(), tags: new Map() }),
    ).rejects.toThrow("The catalog has no row for");
  });
});
