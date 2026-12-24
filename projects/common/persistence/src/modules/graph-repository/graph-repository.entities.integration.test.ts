import { Test } from "@nestjs/testing";
import { getRepositoryToken, TypeOrmModule } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { startPostgresContainer } from "@codebase/persistence/testing";

import { Network } from "../../../testing/fixtures/graphs/generated/network.entities";
import { ShelfTag } from "../../../testing/fixtures/trees/graphed/shelf-tag.entities";
import { Widget } from "../../../testing/fixtures/widget.entities";
import { postgresDataSourceOptions } from "../postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import { withGeneratedEdges } from "../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";

import { GraphRepositoryError } from "./graph-repository.constants";
import { GraphRepository } from "./graph-repository.entities";
import { GraphRepositoryModule } from "./graph-repository.module";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";

// 🧪 Tests

/** Starting Postgres takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

// A diamond under a root, then a tail; node 6 stands alone.
const EDGES = [
  [1, 2],
  [1, 3],
  [2, 4],
  [3, 4],
  [4, 5],
];

describe(GraphRepository, () => {
  let container: StartedPostgresContainer;
  let dataSource: DataSource;
  let shelves: GraphRepository<ShelfTag>;

  const names = async (
    walk: Promise<ShelfTag[]>,
  ): Promise<(number | string)[]> => {
    const rows = await walk;

    return rows.map(({ id }) => id).toSorted((a, b) => a - b);
  };

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    dataSource = new DataSource({
      ...postgresDataSourceOptions(container.connection, {
        entities: [...withGeneratedEdges([ShelfTag, Network]), Widget],
        migrations: [],
      }),
      synchronize: true,
    });
    await dataSource.initialize();
    shelves = new GraphRepository(ShelfTag, dataSource.manager);
    await shelves.insert(
      [1, 2, 3, 4, 5, 6].map((id) => ({ id, name: `shelf ${String(id)}` })),
    );
    await dataSource
      .getRepository("ShelfLink")
      .insert(
        EDGES.map(([sourceNode, targetNode]) => ({ sourceNode, targetNode })),
      );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await dataSource.destroy();
    await container.stop();
  });

  it("finds the parents and children one edge away", async () => {
    expect.hasAssertions();

    await expect(names(shelves.getParents(4))).resolves.toStrictEqual([2, 3]);
    await expect(names(shelves.getChildren(1))).resolves.toStrictEqual([2, 3]);
  });

  it("walks ancestors and descendants once each, the start included, however many paths join them", async () => {
    expect.hasAssertions();

    await expect(names(shelves.findAncestors(5))).resolves.toStrictEqual([
      1, 2, 3, 4, 5,
    ]);
    await expect(names(shelves.findDescendants(1))).resolves.toStrictEqual([
      1, 2, 3, 4, 5,
    ]);
    await expect(names(shelves.findDescendants([2, 3]))).resolves.toStrictEqual(
      [2, 3, 4, 5],
    );
    await expect(shelves.countDescendants(2)).resolves.toBe(3);
    await expect(shelves.countAncestors(2)).resolves.toBe(2);
    await expect(shelves.findDescendants([])).resolves.toStrictEqual([]);
  });

  it("gets the ancestors and descendants, never the start, and the roots and leaves by those names", async () => {
    expect.hasAssertions();

    await expect(names(shelves.getAncestors(5))).resolves.toStrictEqual([
      1, 2, 3, 4,
    ]);
    await expect(names(shelves.getDescendants([2, 3]))).resolves.toStrictEqual([
      4, 5,
    ]);
    await expect(names(shelves.getRoots())).resolves.toStrictEqual([1, 6]);
    await expect(names(shelves.getLeaves())).resolves.toStrictEqual([5, 6]);
  });

  it("accepts a node row as well as its key", async () => {
    expect.hasAssertions();

    const two = await shelves.findOneByOrFail({ id: 2 });

    await expect(names(shelves.findDescendants(two))).resolves.toStrictEqual([
      2, 4, 5,
    ]);
  });

  it("nests a descendants tree with a shared node under each parent, and an ancestors tree upward", async () => {
    expect.hasAssertions();

    const down = await shelves.findDescendantsTree(1);
    const up = await shelves.findAncestorsTree(4);

    expect(down.children.map(({ id }) => id).toSorted()).toStrictEqual([2, 3]);
    expect(
      down.children.flatMap(({ children }) => children.map(({ id }) => id)),
    ).toStrictEqual([4, 4]);
    expect(up.parents.map(({ id }) => id).toSorted()).toStrictEqual([2, 3]);
    expect(up.parents[0]?.parents[0]?.id).toBe(1);
  });

  it("nests every root's tree at once, in two queries", async () => {
    expect.hasAssertions();

    const query = vi.spyOn(dataSource.driver, "createQueryRunner");
    const trees = await shelves.findTrees({ order: { id: "ASC" } });
    const queries = query.mock.calls.length;
    query.mockRestore();

    expect(queries).toBe(2);
    expect(trees.map(({ id }) => id)).toStrictEqual([1, 6]);
    expect(trees).toStrictEqual([
      await shelves.findDescendantsTree(1),
      await shelves.findDescendantsTree(6),
    ]);
  });

  it("builds the walk as a query to extend", async () => {
    expect.hasAssertions();

    const rows = await shelves
      .createDescendantsQueryBuilder("shelf", "reach", 2)
      .andWhere("shelf.id > 2")
      .getMany();

    expect(rows.map(({ id }) => id).toSorted()).toStrictEqual([4, 5]);
  });

  it("finds the siblings, never the node itself", async () => {
    expect.hasAssertions();

    await expect(names(shelves.getSiblings(2))).resolves.toStrictEqual([3]);
    await expect(names(shelves.getSiblings(1))).resolves.toStrictEqual([]);
  });

  it("answers isAncestor for a node, a descendant, and an unrelated one", async () => {
    expect.hasAssertions();

    await expect(shelves.isAncestor(1, 5)).resolves.toBe(true);
    await expect(shelves.isAncestor(5, 1)).resolves.toBe(false);
    await expect(shelves.isAncestor(1, 1)).resolves.toBe(false);
    await expect(shelves.isAncestor(6, 5)).resolves.toBe(false);
  });

  it("finds the roots and the leaves, and forwards find options", async () => {
    expect.hasAssertions();

    await expect(names(shelves.findRoots())).resolves.toStrictEqual([1, 6]);
    await expect(names(shelves.findLeaves())).resolves.toStrictEqual([5, 6]);

    const [first] = await shelves.getChildren(1, { order: { id: "DESC" } });

    expect(first?.id).toBe(3);
  });

  it("returns nothing for a node with nothing there", async () => {
    expect.hasAssertions();

    await expect(shelves.getParents(6)).resolves.toStrictEqual([]);
  });

  it("throws walking a tree from a node that is not stored", async () => {
    expect.hasAssertions();

    await expect(shelves.findDescendantsTree(99)).rejects.toThrow(
      GraphRepositoryError,
    );
  });

  it("walks inside a transaction, seeing its uncommitted edges", async () => {
    expect.hasAssertions();

    await dataSource.transaction(async (manager) => {
      await manager
        .getRepository("ShelfLink")
        .insert({ sourceNode: 5, targetNode: 6 });
      const inside = manager.withRepository(shelves);

      await expect(names(inside.getChildren(5))).resolves.toStrictEqual([6]);
      await expect(names(shelves.getChildren(5))).resolves.toStrictEqual([]);

      await manager
        .getRepository("ShelfLink")
        .delete({ sourceNode: 5, targetNode: 6 });
    });
  });

  it("refuses an entity that declares no generated edge", () => {
    expect.hasAssertions();

    expect(() => new GraphRepository(Widget, dataSource.manager)).toThrow(
      GraphRepositoryError,
    );
  });

  it("refuses an entity named by a string, which cannot declare an edge", () => {
    expect.hasAssertions();

    expect(() => new GraphRepository("ShelfTag", dataSource.manager)).toThrow(
      GraphRepositoryError,
    );
  });

  it("refuses an undirected graph, which has no parents or children", () => {
    expect.hasAssertions();

    expect(() => new GraphRepository(Network, dataSource.manager)).toThrow(
      GraphRepositoryError,
    );
  });

  it("refuses a node row that has no key to walk from", async () => {
    expect.hasAssertions();

    await expect(shelves.getParents(shelves.create())).rejects.toThrow(
      GraphRepositoryError,
    );
  });

  it("provides the graph repository under the token InjectRepository reads", async () => {
    expect.hasAssertions();

    const module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          ...dataSource.options,
          autoLoadEntities: true,
        }),
        GraphRepositoryModule.forFeature([ShelfTag]),
      ],
    }).compile();

    const provided = module.get<GraphRepository<ShelfTag>>(
      getRepositoryToken(ShelfTag),
    );

    await expect(names(provided.getChildren(1))).resolves.toStrictEqual([2, 3]);

    await module.close();
  });
});
