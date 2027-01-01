import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlTablesService } from "../../../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlNormalizationQueryService } from "../postgresql-normalization-query/postgresql-normalization-query.service";

import { PostgresqlNormalizationExamplesService } from "./postgresql-normalization-examples.service";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresNormalizationFinding } from "../../postgresql-normalization.types";

const finding = (
  grade: PostgresNormalizationFinding["grade"],
): PostgresNormalizationFinding => ({
  candidate: {
    breaks: "3NF/BCNF",
    dependents: ["city"],
    determinant: ["zip", "street"],
    kind: "dependency",
    table: "sample.addresses",
  },
  grade,
});

describe(PostgresqlNormalizationExamplesService, () => {
  let service: PostgresqlNormalizationExamplesService;

  /** Answers the one query that reads rows. */
  const answering = (
    answer: () => unknown[],
  ): ReturnType<typeof vi.fn<PostgresQuery>> =>
    vi.fn<PostgresQuery>(async (sql) => {
      await Promise.resolve();
      return sql.startsWith("SELECT") ? answer() : [];
    });

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationExamplesService,
      {
        providers: [
          PostgresqlNormalizationQueryService,
          PostgresqlTablesService,
        ],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationExamplesService,
      { mocks: [PostgresqlNormalizationQueryService, PostgresqlTablesService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationExamplesService);
  });

  it("shows values that differ, without letting one move the cursor", async () => {
    const query = answering(() => [
      {
        counts: [9, 1, 1],
        dependents: ["Par\u001B[2Jis\u009B", "", null],
        determinant: ["75001", 'rue "x"'],
        values: 5,
      },
    ]);

    await expect(service.read(query, [finding("near")])).resolves.toStrictEqual(
      [
        "- sample.addresses: zip, street → city",
        String.raw`  "75001", "rue \"x\"" → "Par\u001b[2Jis " (9 rows), "" (1 row), null (1 row), and 2 more`,
      ],
    );
  });

  it("shortens a long value", async () => {
    const query = answering(() => [
      {
        counts: [1],
        dependents: ["a".repeat(81)],
        determinant: ["1"],
        values: 1,
      },
    ]);

    const [, line] = await service.read(query, [finding("near")]);

    expect(line).toBe(`  "1" → "${"a".repeat(80)}…" (1 row)`);
  });

  it("reads rows of near dependencies alone", async () => {
    const query = answering(() => []);

    await expect(
      service.read(query, [
        finding("observed"),
        finding("suspected"),
        {
          candidate: {
            columns: ["price"],
            kind: "repeated-group",
            table: "sample.addresses",
          },
          grade: "near",
        },
      ]),
    ).resolves.toStrictEqual([]);
    expect(query).not.toHaveBeenCalled();
  });

  it("says why there are none when the query is canceled, and passes other errors on", async () => {
    expect.hasAssertions();

    const failing = (code: string): ReturnType<typeof answering> =>
      answering(() => {
        throw Object.assign(new Error("failed"), { code });
      });

    await expect(
      service.read(failing("57014"), [finding("near")]),
    ).resolves.toStrictEqual([
      "- sample.addresses: zip, street → city: none, since a query was canceled, for example by the statement timeout",
    ]);
    await expect(
      service.read(failing("08006"), [finding("near")]),
    ).rejects.toThrow("failed");
  });
});
