import { beforeAll, describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../../../testing/mocks";
import { PaginationArguments } from "../../../../../pagination/pagination-arguments.entities";
import { PaginationService } from "../../../../../pagination/pagination.service";

import { LiteratureRelationsPagingService } from "./literature-relations-paging.service";

import type { Connection } from "@codebase/interface";

const graphqlServerService = new GraphqlServerService();

const paginationService = new PaginationService(new GraphqlServerService());
const createEmptyConnection = <T>(): Connection<T> =>
  paginationService.createEmptyConnection<T>();

/** A one-edge connection naming the parent and page it answered. */
function connectionFor(
  parentId: string,
  pagination: PaginationArguments,
): Connection<{ id: string }> {
  return graphqlServerService.createConnection({
    edges: [
      graphqlServerService.createEdge(
        { id: `${parentId}:${String(pagination.first ?? "all")}` },
        "cursor",
      ),
    ],
    hasNextPage: false,
    hasPreviousPage: false,
    totalCount: 1,
  });
}

/** The pages a batch answers: one per parent, each naming its request. */
function pagesFor(
  parentIds: string[],
  pagination: PaginationArguments,
): Map<string, Connection<{ id: string }>> {
  return new Map(
    parentIds.map((parentId) => [
      parentId,
      connectionFor(parentId, pagination),
    ]),
  );
}

describe(LiteratureRelationsPagingService, () => {
  let service: LiteratureRelationsPagingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      LiteratureRelationsPagingService,
      {
        providers: [GraphqlServerService, PaginationService],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LiteratureRelationsPagingService,
      {
        providers: [GraphqlServerService, PaginationService],
      },
    );

    expect(instance).toBeInstanceOf(LiteratureRelationsPagingService);
  });

  describe("createConnectionLoader", () => {
    it("pages every parent asking the same page in one call, and each distinct page in its own", async () => {
      expect.hasAssertions();

      const page = vi
        .fn<
          (
            parentIds: string[],
            pagination: PaginationArguments,
          ) => Promise<Map<string, Connection<{ id: string }>>>
        >()
        .mockResolvedValueOnce(
          pagesFor(
            ["a", "b"],
            Object.assign(new PaginationArguments(), { first: 2 }),
          ),
        )
        .mockResolvedValueOnce(
          pagesFor(["a"], Object.assign(new PaginationArguments(), {})),
        );
      const loader = service.createConnectionLoader(page);

      const answers = await Promise.all([
        loader.load({ pagination: { first: 2 }, parentId: "a" }),
        loader.load({ pagination: { first: 2 }, parentId: "b" }),
        loader.load({ pagination: {}, parentId: "a" }),
        loader.load({ pagination: { first: 2 }, parentId: "a" }),
      ]);

      expect(page.mock.calls).toStrictEqual([
        [["a", "b"], { first: 2 }],
        [["a"], {}],
      ]);
      expect(answers.map((answer) => answer.edges[0]?.node.id)).toStrictEqual([
        "a:2",
        "b:2",
        "a:all",
        "a:2",
      ]);
    });

    it("answers a parent the page left out with an empty connection", async () => {
      expect.hasAssertions();

      const loader = service.createConnectionLoader<{ id: string }>(
        vi
          .fn<() => Promise<Map<string, Connection<{ id: string }>>>>()
          .mockResolvedValue(new Map()),
      );

      await expect(
        loader.load({ pagination: { last: 1 }, parentId: "missing" }),
      ).resolves.toStrictEqual(createEmptyConnection());
    });
  });

  describe("paginateQueryByParent", () => {
    it("drops a loaded row that names none of the requested parents", async () => {
      expect.hasAssertions();

      const repository = createRepositoryMock<Text>();
      const builder = repository.createQueryBuilder();
      vi.mocked(builder.getQuery).mockReturnValue("SELECT 1");
      vi.mocked(builder.getParameters).mockReturnValue({});
      vi.mocked(builder.getRawMany).mockResolvedValue([
        {
          beforeCount: "0",
          parentId: "parent",
          throughCount: "0",
          totalCount: "1",
          windowCount: "1",
        },
      ]);
      const child = Object.assign(new Text(), {
        id: "child",
        parentText: Object.assign(new Text(), { id: "parent" }),
      });
      const orphan = Object.assign(new Text(), { id: "orphan" });
      vi.mocked(builder.getMany).mockResolvedValue([child, orphan]);

      const connections = await service.paginateQueryByParent(
        {
          alias: "text",
          load: () => builder,
          parentKey: "text.parent_text_id",
          parentOf: (text) => text.parentText?.id,
          repository,
          sortKey: "text.title",
        },
        ["parent", "parent"],
      );

      expect([...connections.keys()]).toStrictEqual(["parent"]);
      expect(
        connections.get("parent")?.edges.map((edge) => edge.node.id),
      ).toStrictEqual(["child"]);
    });

    it("pins a page's rows with an array subquery, so the planner reads only those rows before joining", async () => {
      expect.hasAssertions();

      const repository = createRepositoryMock<Text>();
      const builder = repository.createQueryBuilder();
      vi.mocked(builder.getQuery).mockReturnValue("SELECT 1");
      vi.mocked(builder.getParameters).mockReturnValue({});
      vi.mocked(builder.getRawMany).mockResolvedValue([]);
      vi.mocked(builder.getMany).mockResolvedValue([]);

      await service.paginateQueryByParent(
        {
          alias: "text",
          load: () => builder,
          parentKey: "text.parent_text_id",
          parentOf: (text) => text.parentText?.id,
          repository,
          sortKey: "text.title",
        },
        ["parent"],
        { first: 5 },
      );

      expect(builder.andWhere).toHaveBeenCalledWith(
        expect.stringContaining('text.id = ANY(ARRAY(SELECT "page"."id" FROM'),
      );
    });
  });
});
