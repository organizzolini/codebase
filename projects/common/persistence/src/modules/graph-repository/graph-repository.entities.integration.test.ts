import { Test } from "@nestjs/testing";
import { getRepositoryToken, TypeOrmModule } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { startPostgresContainer } from "@codebase/persistence/testing";

import { Network } from "../../../testing/fixtures/graphs/generated/network.entities";
import { ShelfBox } from "../../../testing/fixtures/trees/graphed/shelf-box.entities";
import { ShelfRoute } from "../../../testing/fixtures/trees/graphed/shelf-route.entities";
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

/** A path of thousands of edges takes seconds to find. */
const LONG_PATH_TIMEOUT_MILLISECONDS = 30_000;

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

  const ids = (graphs: { nodes: ShelfTag[] }[]): number[][] =>
    graphs.map(({ nodes }) => nodes.map(({ id }) => id));

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    dataSource = new DataSource({
      ...postgresDataSourceOptions(container.connection, {
        entities: [
          ...withGeneratedEdges([ShelfTag, Network]),
          ShelfBox,
          ShelfRoute,
          Widget,
        ],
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

    await expect(names(shelves.findParents(4))).resolves.toStrictEqual([2, 3]);
    await expect(names(shelves.findChildren(1))).resolves.toStrictEqual([2, 3]);
    await expect(shelves.findParents(6)).resolves.toStrictEqual([]);
    await expect(shelves.findChildren([])).resolves.toStrictEqual([]);
  });

  it("finds every ancestor and descendant once, never the start, however many paths join them", async () => {
    expect.hasAssertions();

    await expect(names(shelves.findAncestors(5))).resolves.toStrictEqual([
      1, 2, 3, 4,
    ]);
    await expect(names(shelves.findDescendants([2, 3]))).resolves.toStrictEqual(
      [4, 5],
    );
    await expect(shelves.findDescendants([])).resolves.toStrictEqual([]);
  });

  it("accepts a node row as well as its key", async () => {
    expect.hasAssertions();

    const two = await shelves.findOneByOrFail({ id: 2 });

    await expect(names(shelves.findDescendants(two))).resolves.toStrictEqual([
      4, 5,
    ]);
  });

  it("finds the roots and the leaves, a lone node being both, and forwards find options", async () => {
    expect.hasAssertions();

    await expect(names(shelves.findRoots())).resolves.toStrictEqual([1, 6]);
    await expect(names(shelves.findLeaves())).resolves.toStrictEqual([5, 6]);

    const [first] = await shelves.findChildren(1, { order: { id: "DESC" } });

    expect(first?.id).toBe(3);
  });

  it("finds every path between two nodes, each with its nodes in order and its edges", async () => {
    expect.hasAssertions();

    const paths = await shelves.findPaths(1, 5);

    expect(ids(paths).toSorted()).toStrictEqual([
      [1, 2, 4, 5],
      [1, 3, 4, 5],
    ]);
    expect(
      paths[0]?.edges.map(({ source, target }) => [source, target]),
    ).toStrictEqual(
      paths[0]?.nodes
        .slice(1)
        .map(({ id }, index) => [paths[0]?.nodes[index]?.id, id]),
    );
    await expect(shelves.findPaths(5, 1)).resolves.toStrictEqual([]);
    await expect(shelves.findPaths(1, 6)).resolves.toStrictEqual([]);
  });

  it("stops at the depth and the number of paths asked for", async () => {
    expect.hasAssertions();

    await expect(
      shelves.findPaths(1, 5, { maximumDepth: 2 }),
    ).resolves.toStrictEqual([]);
    await expect(shelves.findPaths(1, 5, { limit: 1 })).resolves.toHaveLength(
      1,
    );
    await expect(shelves.findPaths(1, 5, { limit: 0 })).resolves.toStrictEqual(
      [],
    );
  });

  it("finds a shortest path, the node alone when it is both ends, or null", async () => {
    expect.hasAssertions();

    const path = await shelves.findShortestPath(2, 5);
    const itself = await shelves.findShortestPath(2, 2);

    expect(path?.nodes.map(({ id }) => id)).toStrictEqual([2, 4, 5]);
    expect(itself?.nodes.map(({ id }) => id)).toStrictEqual([2]);
    expect(itself?.edges).toStrictEqual([]);
    await expect(shelves.findShortestPath(1, 6)).resolves.toBeNull();
    await expect(shelves.findShortestPath(99, 99)).resolves.toBeNull();
  });

  it("finds the connected components, a shared node once, in two queries", async () => {
    expect.hasAssertions();

    const query = vi.spyOn(dataSource.driver, "createQueryRunner");
    const components = await shelves.findConnectedComponents({
      order: { id: "ASC" },
    });
    const queries = query.mock.calls.length;
    query.mockRestore();

    expect(queries).toBe(2);
    expect(ids(components)).toStrictEqual([[1, 2, 3, 4, 5], [6]]);
    expect(components.map(({ edges }) => edges.length)).toStrictEqual([5, 0]);
  });

  describe("over a hand-declared edge table", () => {
    let routes: GraphRepository<ShelfTag>;

    // A cycle of two, a third by two edges, and one edge leaves the stored nodes.
    beforeAll(async () => {
      await dataSource.getRepository(ShelfRoute).insert([
        { id: 1, label: "blocks", source: 1, target: 2, weight: 1.5 },
        { id: 2, label: null, source: 2, target: 1, weight: null },
        { id: 3, label: "blocks", source: 2, target: 3, weight: 1 },
        { id: 4, label: "informs", source: 2, target: 3, weight: 2 },
        { id: 5, label: "blocks", source: 3, target: 99, weight: 1 },
        { id: 6, label: "blocks", source: 99, target: 6, weight: 1 },
      ]);
      routes = shelves.withEdges(ShelfRoute);
    });

    it("walks that table, ending on a cycle, and leaves the first repository on its own", async () => {
      expect.hasAssertions();

      await expect(names(routes.findDescendants(1))).resolves.toStrictEqual([
        2, 3,
      ]);
      await expect(names(routes.findAncestors(1))).resolves.toStrictEqual([2]);
      await expect(names(shelves.findDescendants(4))).resolves.toStrictEqual([
        5,
      ]);
    });

    it("carries each edge's label and weight, and finds a path by each parallel edge", async () => {
      expect.hasAssertions();

      const paths = await routes.findPaths(1, 3);

      expect(
        paths.map(({ edges }) => edges[1]?.label).toSorted(),
      ).toStrictEqual(["blocks", "informs"]);
      expect(paths[0]?.edges[0]).toStrictEqual({
        label: "blocks",
        source: 1,
        target: 2,
        weight: 1.5,
      });
    });

    it("never passes through a node that is not stored", async () => {
      expect.hasAssertions();

      await expect(names(routes.findDescendants(3))).resolves.toStrictEqual([]);
      await expect(routes.findPaths(3, 6)).resolves.toStrictEqual([]);
      await expect(routes.findShortestPath(3, 6)).resolves.toBeNull();
    });

    it("counts no edge to a node that is not stored", async () => {
      expect.hasAssertions();

      await expect(names(routes.findRoots())).resolves.toStrictEqual([4, 5, 6]);
      await expect(names(routes.findLeaves())).resolves.toStrictEqual([
        3, 4, 5, 6,
      ]);
    });

    it("leaves out of a component an edge to a node that is not stored", async () => {
      expect.hasAssertions();

      const [first] = await routes.findConnectedComponents({
        order: { id: "ASC" },
      });

      expect(first?.nodes.map(({ id }) => id)).toStrictEqual([1, 2, 3]);
      expect(first?.edges).toHaveLength(4);
    });

    it("keeps its edges inside a transaction", async () => {
      expect.hasAssertions();

      await dataSource.transaction(async (manager) => {
        await expect(
          names(manager.withRepository(routes).findChildren(1)),
        ).resolves.toStrictEqual([2]);
      });
    });
  });

  describe("over many nodes, some deleted", () => {
    let boxes: GraphRepository<ShelfBox>;

    /** Stores the boxes these edges join, and the edges. */
    const store = async (
      edges: readonly (readonly [number, number])[],
    ): Promise<void> => {
      await boxes.insert([...new Set(edges.flat())].map((id) => ({ id })));
      await dataSource.getRepository(ShelfRoute).insert(
        edges.map(([source, target]) => ({
          id: source * 10_000 + target,
          source,
          target,
        })),
      );
    };

    beforeAll(() => {
      boxes = new GraphRepository(ShelfBox, dataSource.manager).withEdges(
        ShelfRoute,
      );
    });

    it("walks no deleted node and no deleted edge", async () => {
      expect.hasAssertions();

      await store([
        [11, 12],
        [12, 14],
        [11, 13],
        [13, 15],
        [15, 14],
        [11, 14],
      ]);
      await boxes.softDelete(12);
      await dataSource
        .getRepository(ShelfRoute)
        .softDelete({ source: 11, target: 14 });

      const path = await boxes.findShortestPath(11, 14);
      const children = await boxes.findChildren(11);
      const descendants = await boxes.findDescendants(11);

      expect(path?.nodes.map(({ id }) => id)).toStrictEqual([11, 13, 15, 14]);
      expect(children.map(({ id }) => id)).toStrictEqual([13]);
      expect(
        descendants.map(({ id }) => id).toSorted((a, b) => a - b),
      ).toStrictEqual([13, 14, 15]);
    });

    it("finds the only path past a tangle of cycles without trying each way through it", async () => {
      expect.hasAssertions();

      const tangle = Array.from({ length: 12 }, (_, index) => 22 + index);
      await store([
        [20, 21],
        ...[21, ...tangle].flatMap((source) =>
          [21, ...tangle]
            .filter((target) => target !== source)
            .map((target): [number, number] => [source, target]),
        ),
        [21, 34],
      ]);

      const paths = await boxes.findPaths(20, 34);

      expect(paths.map(({ nodes }) => nodes.map(({ id }) => id))).toStrictEqual(
        [[20, 21, 34]],
      );
    });

    it("finds the shorter paths first", async () => {
      expect.hasAssertions();

      await store([
        [40, 41],
        [41, 42],
        [42, 43],
        [40, 42],
        [40, 43],
      ]);

      const paths = await boxes.findPaths(40, 43);
      const [first, ...others] = await boxes.findPaths(40, 43, { limit: 1 });

      expect(paths.map(({ edges }) => edges.length)).toStrictEqual([1, 2, 3]);
      expect(first?.edges).toHaveLength(1);
      expect(others).toStrictEqual([]);
    });

    it(
      "follows a shortest path thousands of edges long",
      async () => {
        expect.hasAssertions();

        await store(
          Array.from({ length: 3000 }, (_, index): [number, number] => [
            100 + index,
            101 + index,
          ]),
        );

        const path = await boxes.findShortestPath(100, 3100);

        expect(path?.edges).toHaveLength(3000);
      },
      LONG_PATH_TIMEOUT_MILLISECONDS,
    );
  });

  it("walks inside a transaction, seeing its uncommitted edges", async () => {
    expect.hasAssertions();

    await dataSource.transaction(async (manager) => {
      await manager
        .getRepository("ShelfLink")
        .insert({ sourceNode: 5, targetNode: 6 });
      const inside = manager.withRepository(shelves);

      await expect(names(inside.findChildren(5))).resolves.toStrictEqual([6]);
      await expect(names(shelves.findChildren(5))).resolves.toStrictEqual([]);

      await manager
        .getRepository("ShelfLink")
        .delete({ sourceNode: 5, targetNode: 6 });
    });
  });

  it("refuses an entity that declares no generated edge", async () => {
    expect.hasAssertions();

    await expect(
      new GraphRepository(Widget, dataSource.manager).findRoots(),
    ).rejects.toThrow(GraphRepositoryError);
  });

  it("refuses an entity named by a string, which cannot declare an edge", async () => {
    expect.hasAssertions();

    await expect(
      new GraphRepository("ShelfTag", dataSource.manager).findRoots(),
    ).rejects.toThrow(GraphRepositoryError);
  });

  it("refuses an undirected graph, which has no parents or children", async () => {
    expect.hasAssertions();

    await expect(
      new GraphRepository(Network, dataSource.manager).findRoots(),
    ).rejects.toThrow(GraphRepositoryError);
  });

  it("refuses a node row that has no key to walk from", async () => {
    expect.hasAssertions();

    await expect(shelves.findParents(shelves.create())).rejects.toThrow(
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

    await expect(names(provided.findChildren(1))).resolves.toStrictEqual([
      2, 3,
    ]);

    await module.close();
  });
});
