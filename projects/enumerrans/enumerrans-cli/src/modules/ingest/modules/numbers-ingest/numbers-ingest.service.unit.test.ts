import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { DEFAULT_SEQUENCE_CAPS, TAGS } from "@codebase/enumerrans-core";
import {
  AliquotEdge,
  DivisorEdge,
  NumberEntity,
  NumberTag,
} from "@codebase/enumerrans-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { BATCH_SIZE } from "../../ingest.constants";

import { NumbersIngestService } from "./numbers-ingest.service";

import type { EntityManager } from "typeorm";

/** An id for every catalog tag, as the catalog step returns them. */
const TAG_IDS = new Map<string, string>(
  TAGS.map(({ slug }) => [slug, `${slug}-id`]),
);

describe(NumbersIngestService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);

    expect(instance).toBeInstanceOf(NumbersIngestService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(NumbersIngestService);
  });

  it("computes the numbers under the given caps", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);

    expect(instance.compute(12, DEFAULT_SEQUENCE_CAPS).numbers).toHaveLength(
      12,
    );
  });

  it("empties the edges, numbers and tags, then inserts each", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);
    const manager = createMock<EntityManager>();

    await instance.write(
      manager,
      instance.compute(3, DEFAULT_SEQUENCE_CAPS),
      TAG_IDS,
    );

    expect(manager.query.mock.calls).toStrictEqual([
      ["truncate divisor_edges, aliquot_edges"],
      ["delete from number_tags"],
      ["delete from numbers"],
    ]);
    expect(manager.insert.mock.calls.map(([target]) => target)).toStrictEqual([
      NumberEntity,
      NumberTag,
      DivisorEdge,
      AliquotEdge,
    ]);
  });

  it("inserts in batches, so a large run does not send one huge statement", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);
    const manager = createMock<EntityManager>();

    await instance.write(
      manager,
      instance.compute(BATCH_SIZE + 1, DEFAULT_SEQUENCE_CAPS),
      TAG_IDS,
    );

    const sizes = manager.insert.mock.calls.map(([, items]) =>
      Array.isArray(items) ? items.length : 1,
    );

    expect(sizes).toContain(BATCH_SIZE);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(BATCH_SIZE);
  });

  it("records Object as its injection type, as a circular import would", async () => {
    vi.resetModules();
    vi.doMock("@codebase/observability", () => ({ LoggerService: undefined }));

    const { NumbersIngestService: Reloaded } =
      await import("./numbers-ingest.service");

    expect(Reflect.getMetadata("design:paramtypes", Reloaded)).toStrictEqual([
      Object,
    ]);
    vi.doUnmock("@codebase/observability");
    vi.resetModules();
  });
});
