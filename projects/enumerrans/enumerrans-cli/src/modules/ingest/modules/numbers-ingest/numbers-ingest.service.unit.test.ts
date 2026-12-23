import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { TAGS } from "@codebase/enumerrans-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CHUNK_SIZE } from "../../ingest.constants";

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

  it("builds the tables every number up to the maximum needs", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);

    expect(instance.compute(12)).toMatchObject({
      maximum: 12,
      range: { max: 12 },
    });
  });

  it("refuses a maximum past the published fates before any write", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);

    expect(() => instance.compute(1_000_001)).toThrow(RangeError);
  });

  it("drops rows past the maximum, then writes each table, never truncating", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);
    const manager = createMock<EntityManager>();

    await instance.write(manager, instance.compute(3), TAG_IDS);

    const statements = manager.query.mock.calls.map(
      ([sql]) => /(?:delete from|insert into) (\w+)/u.exec(sql)?.[1],
    );

    expect(statements).toStrictEqual([
      "aliquot_edges",
      "divisor_edges",
      "number_tags",
      "numbers",
      "numbers",
      "number_tags",
      "divisor_edges",
      "aliquot_edges",
    ]);
    expect(
      manager.query.mock.calls.some(([sql]) => sql.includes("truncate")),
    ).toBe(false);
  });

  // Each statement's last parameter is its chunk's last number.
  it("sends one chunk of numbers at a time, each table's parents first", async () => {
    const { instance } = await buildTestingModule(NumbersIngestService);
    const manager = createMock<EntityManager>();

    const sent: unknown[][] = [];
    manager.query.mockImplementation(async (_sql: string, parameters) => {
      sent.push(z.array(z.unknown()).parse(parameters));
      return await Promise.resolve([]);
    });

    await instance.write(manager, instance.compute(CHUNK_SIZE + 1), TAG_IDS);
    // The first four drop rows past the maximum.
    const chunks = sent.slice(4);

    expect(chunks.map((parameters) => parameters.at(-1))).toStrictEqual([
      ...Array.from({ length: 4 }, () => CHUNK_SIZE),
      ...Array.from({ length: 4 }, () => CHUNK_SIZE + 1),
    ]);
    expect(chunks[0]?.[0]).toHaveLength(CHUNK_SIZE);
    expect(chunks[4]?.[0]).toHaveLength(1);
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
