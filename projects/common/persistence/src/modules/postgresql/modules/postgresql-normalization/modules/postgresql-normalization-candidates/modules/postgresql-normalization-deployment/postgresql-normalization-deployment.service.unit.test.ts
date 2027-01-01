import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PostgresqlNormalizationReferencesService } from "../postgresql-normalization-references/postgresql-normalization-references.service";

import { PostgresqlNormalizationDeploymentService } from "./postgresql-normalization-deployment.service";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationForeignKey,
  PostgresNormalizationScope,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";

const ABSENT = "it is not deployed yet";
const UNLINKED =
  "a table it is linked to is not deployed yet, or cannot be read";

const table = (
  name: string,
  ...columns: string[]
): PostgresNormalizationTable => ({
  columns: columns.map((column) => ({
    generated: false,
    name: column,
    nullable: false,
    type: "text",
  })),
  estimatedRows: 7,
  foreignKeys: [],
  name,
  uniqueKeys: [["id"]],
});

const catalog = (
  ...tables: PostgresNormalizationTable[]
): PostgresNormalizationCatalog => ({ skipped: [], tables });

const keyTo = (name: string): PostgresNormalizationForeignKey => ({
  columns: [`${name}_id`],
  referencedColumns: ["id"],
  referencedTable: name,
});

const dependency = (
  determinant: string[],
  ...dependents: string[]
): PostgresNormalizationCandidate => ({
  breaks: "3NF/BCNF",
  dependents,
  determinant,
  kind: "dependency",
  table: "a",
});

/** One link of each kind, all from `a`. */
const LINKS: Record<
  "copy" | "shortcut" | "total",
  PostgresNormalizationCandidate
> = {
  copy: {
    column: "label",
    foreignKey: keyTo("b"),
    kind: "copied-parent-column",
    table: "a",
  },
  shortcut: {
    columns: ["c_id"],
    kind: "shortcut-foreign-key",
    path: [keyTo("b"), keyTo("c")],
    shortcut: keyTo("c"),
    table: "a",
  },
  total: {
    childKey: keyTo("a"),
    childTable: "d",
    column: "d_count",
    kind: "stored-total",
    table: "a",
  },
};

const LINKED = [
  table("a", "id", "b_id", "c_id", "label", "d_count"),
  table("b", "id", "c_id", "label"),
  table("c", "id"),
  table("d", "id", "a_id"),
];

describe(PostgresqlNormalizationDeploymentService, () => {
  let service: PostgresqlNormalizationDeploymentService;

  const scope = (
    candidates: PostgresNormalizationCandidate[],
    ...tables: PostgresNormalizationTable[]
  ): PostgresNormalizationScope => ({
    candidates,
    catalog: catalog(...tables),
    skipped: [],
  });

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PostgresqlNormalizationDeploymentService,
      { providers: [PostgresqlNormalizationReferencesService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlNormalizationDeploymentService,
      { mocks: [PostgresqlNormalizationReferencesService] },
    );

    expect(instance).toBeInstanceOf(PostgresqlNormalizationDeploymentService);
  });

  it("tests everything that is there, whatever else is", () => {
    const branch = {
      ...scope(
        [dependency(["zip"], "city"), ...Object.values(LINKS)],
        table("a", "id", "zip", "city", "b_id", "c_id", "label", "d_count"),
      ),
      skipped: [{ reason: "too wide", table: "a" }],
    };

    expect(
      service.split(
        branch,
        catalog(
          table(
            "a",
            "old",
            "zip",
            "city",
            "b_id",
            "c_id",
            "label",
            "id",
            "d_count",
          ),
          ...LINKED.slice(1),
          table("dropped", "id"),
        ),
      ),
    ).toStrictEqual({ tested: branch, untested: scope([]) });
  });

  it("leaves a table that is not there, or not readable, without rows", () => {
    const candidate = dependency(["zip"], "city");
    const branch = scope(
      [candidate, { ...candidate, table: "b" }],
      table("a", "zip", "city"),
      table("b", "zip", "city"),
    );

    expect(
      service.split(branch, {
        skipped: [{ reason: "the login may not read all of it", table: "b" }],
        tables: [],
      }),
    ).toStrictEqual({
      tested: scope([]),
      untested: {
        candidates: branch.candidates,
        catalog: catalog(
          ...branch.catalog.tables.map((entry) => ({
            ...entry,
            estimatedRows: 0,
          })),
        ),
        skipped: [
          { reason: ABSENT, table: "a" },
          { reason: "the login may not read all of it", table: "b" },
        ],
      },
    });
  });

  it("tests a dependency on the columns that are there, and not the others", () => {
    const there = table("a", "id", "zip", "city");
    const lists: PostgresNormalizationCandidate = {
      determinant: ["id"],
      kind: "independent-lists",
      lists: [["zip"], ["region"]],
      table: "a",
    };
    const derived: PostgresNormalizationCandidate = {
      column: "region",
      kind: "derived-column",
      maintained: true,
      table: "a",
    };

    expect(
      service.split(
        scope(
          [
            dependency(["zip"], "city", "region"),
            dependency(["region"], "city"),
            lists,
            derived,
          ],
          table("a", "id", "zip", "city", "region"),
        ),
        catalog(there),
      ),
    ).toStrictEqual({
      tested: scope([dependency(["zip"], "city")], there),
      untested: {
        ...scope([
          dependency(["zip"], "region"),
          dependency(["region"], "city"),
          lists,
          derived,
        ]),
        skipped: [{ columns: ["region"], reason: ABSENT, table: "a" }],
      },
    });
  });

  it.each([
    ["copy", "b", [], "label"],
    ["copy", "b", ["id"], "label"],
    ["copy", "b", ["label"], "label"],
    ["total", "d", ["id"], "d_count"],
    ["total", "d", [], "d_count"],
    ["shortcut", "b", ["id", "label"], "c_id"],
    ["shortcut", "c", [], "c_id"],
  ] as const)(
    "leaves a %s suspected when %s has only %j there",
    (kind, missing, columns, column) => {
      const [own, ...others] = LINKED;
      const branch = scope([LINKS[kind]], ...(own ? [own] : []));

      const { tested, untested } = service.split(
        branch,
        catalog(
          ...branch.catalog.tables,
          ...others.filter(({ name }) => name !== missing),
          ...(columns.length === 0 ? [] : [table(missing, ...columns)]),
        ),
      );

      expect(tested).toStrictEqual({ ...branch, candidates: [] });
      expect(untested).toStrictEqual({
        ...scope([LINKS[kind]]),
        skipped: [{ columns: [column], reason: UNLINKED, table: "a" }],
      });
    },
  );

  it.each([
    ["copy", "b_id"],
    ["copy", "label"],
    ["total", "d_count"],
    ["total", "id"],
    ["shortcut", "b_id"],
    ["shortcut", "c_id"],
  ] as const)(
    "blames only the missing column when a %s lacks its own %s",
    (kind, missing) => {
      const [own, ...others] = LINKED;
      const branch = scope([LINKS[kind]], ...(own ? [own] : []));

      const { untested } = service.split(
        branch,
        catalog(
          ...branch.catalog.tables.map((entry) => ({
            ...entry,
            columns: entry.columns.filter(({ name }) => name !== missing),
          })),
          ...others,
        ),
      );

      expect(untested).toStrictEqual({
        ...scope([LINKS[kind]]),
        skipped: [{ columns: [missing], reason: ABSENT, table: "a" }],
      });
    },
  );
});
