import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DEFAULT_SEQUENCE_CAPS, GROUPS, TAGS } from "@codebase/enumerrans-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumbersIngestService } from "../numbers-ingest/numbers-ingest.service";

import { FiltersIngestService } from "./filters-ingest.service";

import type { CatalogIds } from "../catalog-ingest/catalog-ingest.types";
import type { IngestedNumber } from "../numbers-ingest/numbers-ingest.types";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { EntityManager, ObjectLiteral } from "typeorm";

const catalogIds: CatalogIds = {
  groups: new Map(GROUPS.map(({ slug }) => [slug, `${slug}-id`])),
  tags: new Map(TAGS.map(({ slug }) => [slug, `${slug}-id`])),
};

/** A manager recording each filter insert's tag id. */
const managerRecordingTagIds = (): {
  manager: DeepMocked<EntityManager>;
  tagIds: unknown[];
} => {
  const manager = createMock<EntityManager>();
  const tagIds: unknown[] = [];
  manager.query.mockImplementation(
    async (
      sql: string,
      parameters?: ObjectLiteral | unknown[],
    ): Promise<unknown[]> => {
      if (sql.includes("insert into filters") && Array.isArray(parameters)) {
        tagIds.push(parameters[2]);
      }

      return await Promise.resolve([]);
    },
  );

  return { manager, tagIds };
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
    const { manager, tagIds } = managerRecordingTagIds();

    await instance.write(manager, numbers, {
      groups: catalogIds.groups,
      tags: new Map(),
    });

    expect(tagIds.length).toBeGreaterThan(0);
    expect(tagIds.every((tagId) => tagId === null)).toBe(true);
  });

  it("writes a tag filter's tag id at parameter 3 when the catalog has its tag row", async () => {
    const { instance } = await buildTestingModule(FiltersIngestService);
    const numbers = await twelveNumbers();
    const { manager, tagIds } = managerRecordingTagIds();

    await instance.write(manager, numbers, catalogIds);

    expect(tagIds.some((tagId) => tagId !== null)).toBe(true);
  });

  it("rejects a group the catalog has no row for", async () => {
    const { instance } = await buildTestingModule(FiltersIngestService);
    const manager = createMock<EntityManager>();

    await expect(
      instance.write(manager, [], { groups: new Map(), tags: new Map() }),
    ).rejects.toThrow("The catalog has no row for");
  });
});
