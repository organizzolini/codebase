import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { DEFAULT_SEQUENCE_CAPS } from "@codebase/enumerrans-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { BATCH_SIZE } from "../../ingest.constants";

import { NumbersIngestService } from "./numbers-ingest.service";

import type { EntityManager } from "typeorm";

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

  it("truncates the numbers and edges, then inserts each", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);
    const manager = createMock<EntityManager>();

    await instance.write(manager, instance.compute(3, DEFAULT_SEQUENCE_CAPS));

    expect(manager.query).toHaveBeenCalledWith(
      "truncate numbers, divisor_edges, aliquot_edges",
    );
    expect(manager.insert).toHaveBeenCalledTimes(3);
  });

  it("inserts in batches, so a large run does not send one huge statement", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);
    const manager = createMock<EntityManager>();

    await instance.write(
      manager,
      instance.compute(BATCH_SIZE + 1, DEFAULT_SEQUENCE_CAPS),
    );

    const sizes = manager.insert.mock.calls.map(([, items]) =>
      Array.isArray(items) ? items.length : 1,
    );

    expect(sizes).toContain(BATCH_SIZE);
    expect(Math.max(...sizes)).toBeLessThanOrEqual(BATCH_SIZE);
  });
});
