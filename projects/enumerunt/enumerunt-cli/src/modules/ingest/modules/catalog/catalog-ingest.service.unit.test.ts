import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import {
  GROUPS,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerunt-core";
import { MetricExpression, OeisSequence } from "@codebase/enumerunt-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CatalogIngestService } from "./catalog-ingest.service";

import type { DeepMocked } from "@golevelup/ts-vitest";
import type { EntityManager, TreeRepository } from "typeorm";

/** A row a catalog id query answers with. */
interface IdRow {
  readonly id: string;
  readonly slug: string;
}

/** The id rows a catalog table answers with, by the table named in the statement. */
const idRowsFor = (sql: string): IdRow[] => {
  const byTable: [string, readonly { slug: string }[]][] = [
    ["from tags", TAGS],
    ["from groups", GROUPS],
    ["from measures", MEASURES],
    ["from metrics", METRICS],
  ];
  const match = byTable.find(([table]) => sql.includes(table));

  return (match?.[1] ?? []).map(({ slug }) => ({ id: `${slug}-id`, slug }));
};

/** A catalog manager that answers each id query from the catalog, and an expression tree held in memory. */
const catalogManager = (
  existing: MetricExpression[] = [],
): {
  manager: DeepMocked<EntityManager>;
  tree: DeepMocked<TreeRepository<MetricExpression>>;
} => {
  const manager = createMock<EntityManager>();
  manager.query.mockImplementation(
    async (sql: string): Promise<IdRow[]> =>
      await Promise.resolve(idRowsFor(sql)),
  );
  const tree = createMock<TreeRepository<MetricExpression>>();
  tree.find.mockResolvedValue(existing);
  tree.remove.mockImplementation(
    async (node: MetricExpression): Promise<MetricExpression> =>
      await Promise.resolve(node),
  );
  tree.save.mockImplementation(
    async (entity) =>
      await Promise.resolve(
        Object.assign(new MetricExpression(), entity, {
          id: `node-${String(entity.path)}`,
        }),
      ),
  );
  manager.getTreeRepository.mockReturnValue(tree);

  return { manager, tree };
};

describe(CatalogIngestService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CatalogIngestService);

    expect(instance).toBeInstanceOf(CatalogIngestService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(CatalogIngestService);
  });

  it("returns the group and tag ids the filters need", async () => {
    const { instance } = await buildTestingModule(CatalogIngestService);
    const { manager } = catalogManager();

    const ids = await instance.write(manager);

    expect(ids.tags.get(TAGS[0]?.slug ?? "")).toBe(`${TAGS[0]?.slug}-id`);
    expect(ids.groups.size).toBe(GROUPS.length);
  });

  it("upserts each expression by its path, then points each metric at its root", async () => {
    const { instance } = await buildTestingModule(CatalogIngestService);
    const { manager, tree } = catalogManager();

    await instance.write(manager);

    const savedPaths = tree.save.mock.calls.map(([entity]) => entity.path);

    expect(savedPaths).toContain(METRICS[0]?.slug);
    expect(manager.update).toHaveBeenCalledWith(
      expect.anything(),
      { id: `${METRICS[0]?.slug}-id` },
      { expressionId: `node-${METRICS[0]?.slug}` },
    );
  });

  it("keeps the id of an expression that already exists", async () => {
    const { instance } = await buildTestingModule(CatalogIngestService);
    const root = Object.assign(new MetricExpression(), {
      id: "kept",
      path: METRICS[0]?.slug ?? "",
    });
    const { manager, tree } = catalogManager([root]);

    await instance.write(manager);

    expect(tree.save.mock.calls[0]?.[0]).toBe(root);
    expect(tree.remove).not.toHaveBeenCalledWith(root);
  });

  it("removes an expression no metric names any more", async () => {
    const { instance } = await buildTestingModule(CatalogIngestService);
    const stale = Object.assign(new MetricExpression(), {
      id: "old",
      path: "retired/0",
    });
    const { manager, tree } = catalogManager([stale]);

    await instance.write(manager);

    expect(tree.remove).toHaveBeenCalledWith(stale);
  });

  it("rejects a catalog whose rows it cannot find after upserting", async () => {
    const { instance } = await buildTestingModule(CatalogIngestService);
    const manager = createMock<EntityManager>();
    manager.query.mockResolvedValue([]);

    await expect(instance.write(manager)).rejects.toThrow(
      "The catalog has no row for",
    );
  });

  it("upserts every OEIS sequence by its id", async () => {
    const { instance } = await buildTestingModule(CatalogIngestService);
    const { manager } = catalogManager();

    await instance.write(manager);

    expect(manager.upsert).toHaveBeenCalledWith(
      OeisSequence,
      OEIS_SEQUENCES.map(({ id, name, note, rank }) => ({
        id,
        name,
        note,
        rank,
      })),
      ["id"],
    );
  });
});
