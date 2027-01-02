import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import {
  Attribute,
  AttributeExpression,
  Meander,
  MEANDERAW_DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
  MeanderawDatabaseModule,
} from "@codebase/meanderaw-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { DrawRecordService } from "../../../draw/modules/draw-record/draw-record.service";
import { AttributesModule } from "../../attributes.module";

import { AttributeCatalogModule } from "./attribute-catalog.module";
import { AttributeCatalogService } from "./attribute-catalog.service";
import { AttributeDefinitionsService } from "./modules/attribute-definitions/attribute-definitions.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Writes the whole catalog into a throwaway Postgres. */
describe(AttributeCatalogService, () => {
  let database: DatabaseTestingModule;
  let records: DrawRecordService;
  let service: AttributeCatalogService;
  let ids: Map<string, string>;

  /** Every attribute and tree node, in a settled order. */
  const snapshot = async (): Promise<unknown> => {
    const { manager } = database.dataSource;
    return {
      attributes: await manager
        .getRepository(Attribute)
        .find({ order: { slug: "ASC" } }),
      nodes: await manager
        .getRepository(AttributeExpression)
        .find({ order: { id: "ASC" } }),
    };
  };

  const sync = async (): Promise<Map<string, string>> =>
    database.dataSource.transaction(async (manager) => service.sync(manager));

  /** A stored tree as `operator(operands)`, its leaves the slugs they read. */
  const written = async (
    manager: EntityManager,
    slug: string,
  ): Promise<string> => {
    const nodes = await manager.getRepository(AttributeExpression).find({
      order: { id: "ASC" },
      relations: { attribute: true },
    });
    const write = (node: AttributeExpression | undefined): string => {
      if (node === undefined) return "";
      if (node.kind === "number") return String(node.value);
      if (node.kind === "attribute") return node.attribute?.slug ?? "";

      return `${node.operator}(${nodes
        .filter(({ parentId }) => parentId === node.id)
        .toSorted((left, right) => left.position - right.position)
        .map((child) => write(child))
        .join(", ")})`;
    };
    const { expressionId } = await manager.findOneByOrFail(Attribute, { slug });

    return write(nodes.find(({ id }) => id === expressionId));
  };

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: MeanderawDatabaseModule,
      entities: [...MEANDERAW_DATABASE_ENTITIES],
      imports: [
        AttributeCatalogModule,
        AttributesModule,
        CodeModule,
        MatrixModule,
      ],
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      project: "meanderaw",
      providers: [DrawRecordService],
    });
    records = database.module.get(DrawRecordService);
    service = database.module.get(AttributeCatalogService, { strict: false });
    ids = await sync();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("writes an attribute for every definition, values beneath their fields", async () => {
    expect.hasAssertions();

    const definitions = database.module
      .get(AttributeDefinitionsService, { strict: false })
      .definitions();
    const rows = await database.dataSource.manager
      .getRepository(Attribute)
      .find({
        order: { slug: "ASC" },
        relations: { parent: true },
      });

    expect(rows).toHaveLength(definitions.length);
    expect(ids).toStrictEqual(new Map(rows.map(({ id, slug }) => [slug, id])));
    expect(
      Object.fromEntries(
        rows.map(({ parent, slug }) => [slug, parent?.slug ?? null]),
      ),
    ).toStrictEqual(
      Object.fromEntries(
        definitions.map(({ parentSlug, slug }) => [slug, parentSlug]),
      ),
    );
  });

  it("stores every tree with each leaf resolved to an attribute", async () => {
    expect.hasAssertions();

    const { manager } = database.dataSource;

    await expect(written(manager, "density")).resolves.toBe(
      "divide(ink-point-count, multiply(rows, unit-columns))",
    );
    await expect(
      written(manager, "longest-horizontal-run-equals-columns-minus-one"),
    ).resolves.toBe(
      "equal(longest-horizontal-run-length, subtract(unit-columns, 1))",
    );
    await expect(
      manager.query(
        "SELECT count(*)::int AS count FROM meanderaw.attributes WHERE expression_id IS NOT NULL",
      ),
    ).resolves.toStrictEqual([{ count: 84 }]);
  });

  it("links one Code to exactly its attributes, adding its values", async () => {
    expect.hasAssertions();

    // An arcade, so it links to a pattern like any yes-or-no attribute.
    const record = records.record("01x03y4cb");
    const slugs = service.toSlugs(record);

    await service.addValues(database.dataSource.manager, ids, slugs);

    expect(record.attributes["isArcade"]).toBe(true);
    expect(slugs).toStrictEqual(
      expect.arrayContaining([
        "arcade",
        "columns-1",
        "density-1",
        "rows-3",
        "unit-columns-1",
      ]),
    );
    expect(slugs.every((slug) => ids.has(slug))).toBe(true);
  });

  it("changes no id and adds no row on a second run", async () => {
    expect.hasAssertions();

    ids = await sync();
    const before = await snapshot();
    const after = await sync();

    expect(after).toStrictEqual(ids);
    await expect(snapshot()).resolves.toStrictEqual(before);
  });

  it("adds a value once, beneath its field", async () => {
    expect.hasAssertions();

    const known = new Map(ids);
    const { manager } = database.dataSource;
    await service.addValues(manager, known, ["dot-count-7", "dot-count-7"]);
    const id = known.get("dot-count-7");
    await service.addValues(manager, known, ["dot-count-7"]);

    expect(known.get("dot-count-7")).toBe(id);

    ids = await sync();

    expect(ids.get("dot-count-7")).toBe(id);
    await expect(
      manager.findOneByOrFail(Attribute, { slug: "dot-count-7" }),
    ).resolves.toMatchObject({
      isGroupable: false,
      name: "7",
      parentId: ids.get("dot-count"),
      value: 7,
    });
  });

  it("removes an attribute that is gone, with its links, and restores changed rows and trees", async () => {
    expect.hasAssertions();

    const { manager } = database.dataSource;
    const stale = await manager.save(Attribute, {
      name: "Gone",
      rank: 0,
      slug: "gone",
    });
    const meander = await manager.save(Meander, {
      ...records.record("01x01ye"),
      attributes: [stale],
    });
    await manager.update(Attribute, { slug: "dot-count" }, { name: "Renamed" });
    await manager.update(
      AttributeExpression,
      { kind: "number" },
      { value: 99 },
    );
    const density = await written(manager, "density");

    const after = await sync();

    expect(after).toStrictEqual(ids);
    await expect(
      manager.findOneByOrFail(Attribute, { slug: "dot-count" }),
    ).resolves.not.toMatchObject({ name: "Renamed" });
    await expect(written(manager, "density")).resolves.toBe(density);
    await expect(
      manager.countBy(AttributeExpression, { value: 99 }),
    ).resolves.toBe(0);
    await expect(
      manager.findOneOrFail(Meander, {
        relations: { attributes: true },
        where: { id: meander.id },
      }),
    ).resolves.toMatchObject({ attributes: [] });
  });

  it("removes a tree from a measured attribute", async () => {
    expect.hasAssertions();

    const { manager } = database.dataSource;
    const node = await manager.save(AttributeExpression, {
      kind: "number",
      position: 0,
      value: 1,
    });
    await manager.update(
      Attribute,
      { slug: "dot-count" },
      { expressionId: node.id },
    );

    await sync();

    await expect(written(manager, "dot-count")).resolves.toBe("");
    await expect(
      manager.countBy(AttributeExpression, { id: node.id }),
    ).resolves.toBe(0);
  });

  it("removes a tree no attribute names, and then the attribute it read", async () => {
    expect.hasAssertions();

    const { manager } = database.dataSource;
    const stale = await manager.save(Attribute, {
      name: "Stale",
      rank: 0,
      slug: "stale",
    });
    const root = await manager.save(AttributeExpression, {
      kind: "operator",
      operator: "add",
      position: 0,
    });
    await manager.save(AttributeExpression, {
      attributeId: stale.id,
      kind: "attribute",
      parent: root,
      position: 0,
    });
    const nodes = await manager.count(AttributeExpression);

    await sync();

    await expect(manager.count(AttributeExpression)).resolves.toBe(nodes - 2);
    await expect(manager.countBy(Attribute, { slug: "stale" })).resolves.toBe(
      0,
    );
  });

  it("changes nothing in rows the migrations moved and gathered", async () => {
    expect.hasAssertions();

    const migrations = await new DataSource({
      ...database.dataSource.options,
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
    }).initialize();
    const definitions = database.module
      .get(AttributeDefinitionsService, { strict: false })
      .definitions()
      .filter(({ kind }) => kind === "attribute");
    /** Fields newer than the roots' migration, which cannot place them. */
    const added = new Set<unknown>(["running-piece-count"]);
    /** Every older attribute and tree node, less its timestamps. */
    const rows = async (): Promise<unknown[]> =>
      Object.values(
        (await snapshot()) as Record<string, Record<string, unknown>[]>,
      )
        .flat()
        .filter(({ slug }) => !added.has(slug))
        .map(({ createdAt: _created, updatedAt: _updated, ...row }) => row);
    const headings: Record<string, string> = {
      comparison: "Comparisons",
      pattern: "Patterns",
      trait: "Traits",
    };

    try {
      // The natural keys' migration, the letters', then the roots'.
      await migrations.undoLastMigration();
      await migrations.undoLastMigration();
      await migrations.undoLastMigration();
      // The previous shape: no root, one rank over every field, and a heading.
      for (const [
        index,
        { parentSlug, section, slug },
      ] of definitions.entries()) {
        const heading = parentSlug === "size" ? "Size" : headings[slug];

        await database.dataSource.query(
          "UPDATE attributes SET rank = $1, section = $2 WHERE slug = $3 AND parent_id IS NULL",
          [index + 1, section ?? heading ?? "Measures", slug],
        );
      }
      // A third of the turnings counted once, a third twice, a third never.
      await database.dataSource.query(
        `INSERT INTO attributes (slug, name, rank, "value", parent_id)
         SELECT slug || '-' || rank::int % 3, rank::int % 3, 0, rank::int % 3, id FROM attributes
         WHERE section IN ('Arabic', 'Greek', 'Hangul', 'Hanzi', 'Hebrew', 'Katakana', 'Latin') AND rank::int % 3 > 0`,
      );
      // Whatever the letters' migration writes, it writes over these.
      await database.dataSource.query(
        "UPDATE attributes SET name = 'x', note = 'x', rank = 0 WHERE section IN ('Arabic', 'Greek', 'Hangul', 'Hanzi', 'Hebrew', 'Katakana', 'Latin')",
      );
      await migrations.runMigrations();
    } finally {
      await migrations.destroy();
    }
    const migrated = await rows();
    const attributes = await database.dataSource.manager
      .getRepository(Attribute)
      .find({ order: { slug: "ASC" } });
    const stored = new Map(attributes.map(({ id, slug }) => [slug, id]));

    await expect(sync()).resolves.toStrictEqual(stored);
    await expect(rows()).resolves.toStrictEqual(migrated);
  });

  it("rolls back with the caller's transaction", async () => {
    expect.hasAssertions();

    const before = await snapshot();

    await expect(
      database.dataSource.transaction(async (manager) => {
        await manager.delete(Attribute, { slug: "reducible" });
        await service.sync(manager);
        throw new Error("stop");
      }),
    ).rejects.toThrow("stop");

    await expect(snapshot()).resolves.toStrictEqual(before);
  });
});
