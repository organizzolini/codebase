import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import {
  MEANDERAW_DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
  MeanderawDatabaseModule,
  MeanderTag,
  refreshTagTrees,
  Tag,
  TagTree,
} from "@codebase/meanderaw-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { AttributesModule } from "../attributes/attributes.module";
import { DrawRecordService } from "../draw/modules/draw-record/draw-record.service";

import { TagDefinitionsService } from "./modules/tag-definitions/tag-definitions.service";
import { TagsModule } from "./tags.module";
import { TagsService } from "./tags.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Writes the catalog's tags into a throwaway Postgres. */
describe(TagsService, () => {
  let database: DatabaseTestingModule;
  let records: DrawRecordService;
  let service: TagsService;
  let ids: Map<string, number>;

  /** Every tag, edge and tree row, in a settled order. */
  const snapshot = async (): Promise<unknown> => {
    const { manager } = database.dataSource;
    return {
      edges: await manager.query<unknown[]>(
        "SELECT source_node, target_node FROM meanderaw.tag_edges ORDER BY 1, 2",
      ),
      tags: await manager.getRepository(Tag).find({ order: { id: "ASC" } }),
      trees: await manager.getRepository(TagTree).find({
        order: { ancestorId: "ASC", descendantId: "ASC" },
      }),
    };
  };

  /** The slugs above a tag, itself included, by the closure table. */
  const ancestors = async (slug: string): Promise<string[]> => {
    const rows = await database.dataSource.query<{ slug: string }[]>(
      `SELECT above.slug FROM meanderaw.tags AS below
       INNER JOIN meanderaw.tag_trees AS tree ON tree.descendant_id = below.id
       INNER JOIN meanderaw.tags AS above ON above.id = tree.ancestor_id
       WHERE below.slug = $1 ORDER BY above.slug`,
      [slug],
    );
    return rows.map((row) => row.slug);
  };

  const sync = async (): Promise<Map<string, number>> =>
    database.dataSource.transaction(async (manager) => service.sync(manager));

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: MeanderawDatabaseModule,
      entities: [...MEANDERAW_DATABASE_ENTITIES],
      imports: [AttributesModule, CodeModule, MatrixModule, TagsModule],
      migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      project: "meanderaw",
      providers: [DrawRecordService],
    });
    records = database.module.get(DrawRecordService);
    service = database.module.get(TagsService, { strict: false });
    ids = await sync();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("writes a tag for every definition, with no meanders", async () => {
    expect.hasAssertions();

    const definitions = database.module
      .get(TagDefinitionsService)
      .definitions();
    const tags = await database.dataSource.manager.find(Tag);

    expect(tags).toHaveLength(definitions.length);
    expect(ids).toStrictEqual(new Map(tags.map(({ id, slug }) => [slug, id])));
    expect(
      tags.filter((tag) => tag.isRequired).map((tag) => tag.slug),
    ).toStrictEqual(["rows"]);
    expect(
      tags.filter((tag) => tag.isDefaultGroup).map((tag) => tag.slug),
    ).toStrictEqual(["patterns"]);
    await expect(
      ancestors("ain-final-southeast-arabic-count"),
    ).resolves.toStrictEqual([
      "ain-arabic",
      "ain-final-southeast-arabic-count",
      "arabic",
      "letters",
    ]);
  });

  it("links one Code to exactly its tags, adding its values", async () => {
    expect.hasAssertions();

    // An arcade, so it links to a pattern like any yes-or-no attribute.
    const record = records.record("03x03y4658cc3bb");
    const slugs = service.toSlugs(record);

    await database.dataSource.transaction(async (manager) => {
      await service.addValues(manager, ids, slugs);
      await refreshTagTrees(manager);
    });

    expect(record.attributes["isArcade"]).toBe(true);
    expect(slugs.toSorted()).toStrictEqual(
      [
        "rows-3",
        "columns-3",
        "arcade",
        "betti-number-0-count-2",
        "betti-number-1-count-2",
        "bottom-border-touch-count-1",
        "corner-count-2",
        "density-1",
        "double-horizontal-edge-count-1",
        "double-vertical-edge-count-2",
        "east-edge-count-4",
        "edge-count-9",
        "embedded-u-count-2",
        "fork-count-2",
        "free-end-count-2",
        "i-northeast-half-latin-count-1",
        "i-northeast-latin-count-1",
        "i-northwest-half-latin-count-1",
        "i-northwest-latin-count-1",
        "i-southeast-half-latin-count-1",
        "i-southeast-latin-count-1",
        "i-southwest-half-latin-count-1",
        "i-southwest-latin-count-1",
        "ink-point-count-9",
        "longest-horizontal-run-length-3",
        "longest-vertical-run-length-2",
        "max-monotonic-turn-length-2",
        "north-edge-count-5",
        "north-fork-count-2",
        "south-east-corner-count-1",
        "south-edge-count-5",
        "south-west-corner-count-1",
        "tightest-turn-count-1",
        "tile-crossing-count-1",
        "tile-crossing-cycle-count-1",
        "top-border-touch-count-2",
        "total-turn-count-2",
        "total-turn-count-is-at-most-two",
        "west-edge-count-4",
        "ends-are-lattice-neighbors",
        "free-ends-equal-forks",
        "longest-one-way-turn-equals-rows-minus-one",
        "longest-vertical-run-equals-rows-minus-one",
      ].toSorted(),
    );
    expect(slugs.every((slug) => ids.has(slug))).toBe(true);
  });

  it("changes no id and adds no row on a second run", async () => {
    expect.hasAssertions();

    const before = await snapshot();
    const after = await sync();

    expect(after).toStrictEqual(ids);
    await expect(snapshot()).resolves.toStrictEqual(before);
  });

  it("adds a value once, beneath its attribute", async () => {
    expect.hasAssertions();

    const known = new Map(ids);
    const { manager } = database.dataSource;
    await service.addValues(manager, known, ["dot-count-7", "dot-count-7"]);
    const id = known.get("dot-count-7");
    await service.addValues(manager, known, ["dot-count-7"]);

    expect(known.get("dot-count-7")).toBe(id);

    ids = await sync();

    expect(ids.get("dot-count-7")).toBe(id);
    await expect(ancestors("dot-count-7")).resolves.toStrictEqual([
      "dot-count",
      "dot-count-7",
    ]);
    await expect(
      manager.findOneByOrFail(Tag, { slug: "dot-count-7" }),
    ).resolves.toMatchObject({
      isGroupable: false,
      key: "dot-count_dot-count-7",
      name: "7",
      value: 7,
    });
  });

  it("removes a tag whose attribute is gone, with its links, and restores changed fields", async () => {
    expect.hasAssertions();

    const { manager } = database.dataSource;
    const stale = await manager.save(Tag, {
      key: "gone",
      name: "Gone",
      slug: "gone",
    });
    await manager.query(
      "INSERT INTO meanderaw.tag_edges (source_node, target_node) VALUES ($1, $2)",
      [ids.get("comparisons"), stale.id],
    );
    await manager.save(Tag, {
      key: "gone-4",
      name: "4",
      slug: "gone-4",
      value: 4,
    });
    await manager.update(Tag, { slug: "dot-count" }, { name: "Renamed" });
    await manager.insert(MeanderTag, { meanderNumber: 1, tagId: stale.id });

    const after = await sync();

    expect(after).toStrictEqual(ids);
    await expect(
      manager.findOneByOrFail(Tag, { slug: "dot-count" }),
    ).resolves.not.toMatchObject({
      name: "Renamed",
    });
    await expect(
      manager.query(
        "SELECT 1 FROM meanderaw.tag_edges WHERE target_node = $1",
        [stale.id],
      ),
    ).resolves.toStrictEqual([]);
    await expect(
      manager.countBy(TagTree, { descendantId: stale.id }),
    ).resolves.toBe(0);
    await expect(
      manager.countBy(MeanderTag, { tagId: stale.id }),
    ).resolves.toBe(0);
  });

  it("removes an edge no definition stands for, between tags it keeps", async () => {
    expect.hasAssertions();

    const { manager } = database.dataSource;
    const before = await snapshot();
    // Comparisons do not sit beneath the rows.
    await manager.query(
      "INSERT INTO meanderaw.tag_edges (source_node, target_node) VALUES ($1, $2)",
      [ids.get("rows"), ids.get("comparisons")],
    );

    await sync();

    await expect(snapshot()).resolves.toStrictEqual(before);
  });

  it("rolls back with the caller's transaction", async () => {
    expect.hasAssertions();

    const before = await snapshot();

    await expect(
      database.dataSource.transaction(async (manager) => {
        await manager.delete(Tag, { slug: "dot-count" });
        await service.sync(manager);
        throw new Error("stop");
      }),
    ).rejects.toThrow("stop");

    await expect(snapshot()).resolves.toStrictEqual(before);
  });
});
