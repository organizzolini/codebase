import { Inject, Injectable } from "@nestjs/common";
import DataLoader from "dataloader";

import { GraphqlServerService } from "@codebase/interface";

import { LOAD_CHUNK_SIZE } from "../../../../../pagination/pagination.constants";
import { PaginationService } from "../../../../../pagination/pagination.service";

import { EMPTY_PARTITION_COUNTS } from "./literature-relations-paging.constants";

import type {
  IdentifiedEntity,
  PageLimits,
  SqlCondition,
} from "../../../../../pagination/pagination.types";
import type {
  ConnectionRequest,
  PartitionBounds,
  PartitionCounts,
  PartitionedConnectionQuery,
  PartitionedCursorPosition,
  RelationPagination,
} from "../../../../literature.types";
import type { Connection } from "@codebase/interface";

/**
 * Pages the children of many parents at once, and batches those requests in a loader.
 */
@Injectable()
export class LiteratureRelationsPagingService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(PaginationService)
    private readonly paginationService: PaginationService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds one parent's connection and its neighbor flags, as `paginateQuery` does. A `before` cursor always leaves a next page.
   */
  private assembleConnection<Entity extends IdentifiedEntity>(
    nodes: readonly Entity[],
    page: PartitionBounds & {
      readonly counts: PartitionCounts;
      readonly limits: PageLimits;
    },
  ): Connection<Entity> {
    const { counts, limits } = page;
    const first =
      limits.first === null
        ? counts.windowCount
        : Math.max(limits.first, counts.throughCount);
    const firstCut = Math.min(counts.windowCount, first);
    const startsAfterFirstRow =
      page.after !== null && (page.before === null || counts.beforeCount > 0);

    return this.graphqlServerService.createConnection<Entity>({
      edges: nodes.map((node) =>
        this.graphqlServerService.createEdge(
          node,
          this.graphqlServerService.toCursor({ id: node.id }),
        ),
      ),
      hasNextPage:
        page.before !== null || counts.windowCount > firstCut,
      hasPreviousPage:
        (limits.last !== null && firstCut > limits.last) || startsAfterFirstRow,
      totalCount: counts.totalCount,
    });
  }

  /**
   * Counts each parent's children in one grouped statement: all, those between the cursors, those a page runs through, and those before `before`.
   */
  private async countPartitions<Entity extends IdentifiedEntity>(
    query: PartitionedConnectionQuery<Entity>,
    parentIds: readonly string[],
    page: {
      readonly bounds: PartitionBounds;
      readonly through: null | number;
    },
  ): Promise<Map<string, PartitionCounts>> {
    const { bounds, through } = page;
    const window = this.windowCondition(query, bounds);
    const throughSql =
      through === null
        ? "FALSE"
        : `${window.sql} AND ${query.sortKey} <= :partitionThrough`;
    const beforeSql =
      bounds.before === null
        ? "FALSE"
        : `${query.parentKey} = :partitionBeforeParent AND ${this.toRowKey(query)} < (:partitionBeforeKey, :partitionBeforeId)`;
    const rows = await query.repository
      .createQueryBuilder(query.alias)
      .select(query.parentKey, "parentId")
      .addSelect("COUNT(*)", "totalCount")
      .addSelect(`COUNT(*) FILTER (WHERE ${window.sql})`, "windowCount")
      .addSelect(`COUNT(*) FILTER (WHERE ${beforeSql})`, "beforeCount")
      .addSelect(`COUNT(*) FILTER (WHERE ${throughSql})`, "throughCount")
      .where(`${query.parentKey} IN (:...partitionParentIds)`, {
        partitionParentIds: parentIds,
      })
      .setParameters({ ...window.parameters, partitionThrough: through })
      .groupBy(query.parentKey)
      .getRawMany<Record<"parentId" | keyof PartitionCounts, string>>();

    return new Map(
      rows.map((row) => [
        row.parentId,
        {
          beforeCount: Number(row.beforeCount),
          throughCount: Number(row.throughCount),
          totalCount: Number(row.totalCount),
          windowCount: Number(row.windowCount),
        },
      ]),
    );
  }

  /**
   * Resolves `after` and `before` cursors to the rows they name, in one statement; null when absent, malformed, or unknown.
   */
  private async findCursorPositions<Entity extends IdentifiedEntity>(
    query: PartitionedConnectionQuery<Entity>,
    parentIds: readonly string[],
    pagination: RelationPagination,
  ): Promise<PartitionBounds> {
    const afterId = this.paginationService.readCursorId(pagination.after);
    const beforeId = this.paginationService.readCursorId(pagination.before);
    const cursorIds = [afterId, beforeId].filter((id) => id !== null);
    if (cursorIds.length === 0) {
      return { after: null, before: null };
    }

    const rows = await query.repository
      .createQueryBuilder(query.alias)
      .select(`${query.alias}.id`, "id")
      .addSelect(query.sortKey, "key")
      .addSelect(query.parentKey, "parentId")
      .where(`${query.parentKey} IN (:...partitionParentIds)`, {
        partitionParentIds: parentIds,
      })
      .andWhere(`${query.alias}.id IN (:...partitionCursorIds)`, {
        partitionCursorIds: cursorIds,
      })
      .getRawMany<PartitionedCursorPosition>();
    const byId = new Map(rows.map((row) => [row.id, row]));

    return {
      after: afterId === null ? null : (byId.get(afterId) ?? null),
      before: beforeId === null ? null : (byId.get(beforeId) ?? null),
    };
  }

  /**
   * Loads every parent's page in one statement. An array subquery pins the page's ids, as a semi join made the planner join every row.
   */
  private async loadPartitionPages<Entity extends IdentifiedEntity>(
    query: PartitionedConnectionQuery<Entity>,
    parentIds: readonly string[],
    page: {
      readonly bounds: PartitionBounds;
      readonly limits: PageLimits;
      readonly through: null | number;
    },
  ): Promise<Entity[]> {
    const window = this.windowCondition(query, page.bounds);
    const numbered = query.repository
      .createQueryBuilder(query.alias)
      .select(`${query.alias}.id`, "id")
      .addSelect(
        `ROW_NUMBER() OVER (PARTITION BY ${query.parentKey} ORDER BY ${query.sortKey}, ${query.alias}.id)`,
        "position",
      )
      .addSelect(`COUNT(*) OVER (PARTITION BY ${query.parentKey})`, "size")
      .addSelect(
        `COUNT(*) FILTER (WHERE ${query.sortKey} <= :partitionThrough) OVER (PARTITION BY ${query.parentKey})`,
        "through",
      )
      .where(`${query.parentKey} IN (:...partitionParentIds)`, {
        partitionParentIds: parentIds,
      })
      .andWhere(window.sql, window.parameters)
      .setParameter("partitionThrough", page.through);
    const cut = this.pageCondition(page.limits);

    return query
      .load()
      .andWhere(
        `${query.alias}.id = ANY(ARRAY(SELECT "page"."id" FROM (${numbered.getQuery()}) "page" WHERE ${cut.sql}))`,
      )
      .setParameters({ ...numbered.getParameters(), ...cut.parameters })
      .orderBy(query.sortKey, "ASC")
      .addOrderBy(`${query.alias}.id`, "ASC")
      .getMany();
  }

  /**
   * Keeps the numbered rows `first` or the through row leaves, then the last `last` of those. An absent limit cuts nothing.
   */
  private pageCondition(limits: PageLimits): SqlCondition {
    const conditions: string[] = [];
    const first = `GREATEST(:partitionFirst, "page"."through")`;
    if (limits.first !== null) {
      conditions.push(`"page"."position" <= ${first}`);
    }
    if (limits.last !== null) {
      const kept =
        limits.first === null
          ? `"page"."size"`
          : `LEAST("page"."size", ${first})`;
      conditions.push(`"page"."position" > ${kept} - :partitionLast`);
    }

    return {
      parameters: { partitionFirst: limits.first, partitionLast: limits.last },
      sql: conditions.length === 0 ? "TRUE" : conditions.join(" AND "),
    };
  }

  /** Keys one page's arguments, so requests asking the same page share a batch. */
  private toPaginationKey(pagination: RelationPagination): string {
    return JSON.stringify([
      pagination.first ?? null,
      pagination.after ?? null,
      pagination.last ?? null,
      pagination.before ?? null,
      pagination.throughIndex ?? null,
    ]);
  }

  /** Keys one parent's page request, which the loader caches its answer under. */
  private toRequestKey(request: ConnectionRequest): string {
    return `${request.parentId}:${this.toPaginationKey(request.pagination)}`;
  }

  /** The sort key and id tuple every partitioned page orders and bounds by. */
  private toRowKey<Entity extends IdentifiedEntity>(
    query: PartitionedConnectionQuery<Entity>,
  ): string {
    return `(${query.sortKey}, ${query.alias}.id)`;
  }

  /**
   * Narrows each parent's children to those between the cursors. A cursor
   * bounds only its own parent's children, so every other parent passes it.
   */
  private windowCondition<Entity extends IdentifiedEntity>(
    query: PartitionedConnectionQuery<Entity>,
    bounds: PartitionBounds,
  ): SqlCondition {
    const row = this.toRowKey(query);
    const conditions: string[] = [];
    const parameters: Record<string, unknown> = {};
    if (bounds.after !== null) {
      conditions.push(
        `(${query.parentKey} <> :partitionAfterParent OR ${row} > (:partitionAfterKey, :partitionAfterId))`,
      );
      Object.assign(parameters, {
        partitionAfterId: bounds.after.id,
        partitionAfterKey: bounds.after.key,
        partitionAfterParent: bounds.after.parentId,
      });
    }
    if (bounds.before !== null) {
      conditions.push(
        `(${query.parentKey} <> :partitionBeforeParent OR ${row} < (:partitionBeforeKey, :partitionBeforeId))`,
      );
      Object.assign(parameters, {
        partitionBeforeId: bounds.before.id,
        partitionBeforeKey: bounds.before.key,
        partitionBeforeParent: bounds.before.parentId,
      });
    }

    return {
      parameters,
      sql: conditions.length === 0 ? "TRUE" : conditions.join(" AND "),
    };
  }

  // 🌎 Public Methods

  /**
   * Batches relation connection requests in one tick into a single call paging all parents together. Answers are cached per request.
   */
  public createConnectionLoader<Node>(
    page: (
      parentIds: string[],
      pagination: RelationPagination,
    ) => Promise<ReadonlyMap<string, Connection<Node>>>,
  ): DataLoader<ConnectionRequest, Connection<Node>, string> {
    return new DataLoader<ConnectionRequest, Connection<Node>, string>(
      async (requests) => {
        const groups = new Map<
          string,
          {
            members: { parentId: string; position: number }[];
            pagination: RelationPagination;
          }
        >();
        for (const [position, request] of requests.entries()) {
          const key = this.toPaginationKey(request.pagination);
          const group = groups.get(key) ?? {
            members: [],
            pagination: request.pagination,
          };
          group.members.push({ parentId: request.parentId, position });
          groups.set(key, group);
        }

        const answers: Connection<Node>[] = [];
        await Promise.all(
          [...groups.values()].map(async ({ members, pagination }) => {
            const pages = await page(
              members.map((member) => member.parentId),
              pagination,
            );
            for (const { parentId, position } of members) {
              answers[position] =
                pages.get(parentId) ??
                this.paginationService.createEmptyConnection<Node>();
            }
          }),
        );
        return answers;
      },
      {
        cacheKeyFn: (request: ConnectionRequest) => this.toRequestKey(request),
        maxBatchSize: LOAD_CHUNK_SIZE,
      },
    );
  }

  /**
   * Pages each parent's children exactly as `paginateQuery` pages that parent alone, in a fixed number of statements regardless of parent count.
   */
  public async paginateQueryByParent<Entity extends IdentifiedEntity>(
    query: PartitionedConnectionQuery<Entity>,
    parentIds: readonly string[],
    pagination: RelationPagination = {},
  ): Promise<Map<string, Connection<Entity>>> {
    const parents = [...new Set(parentIds)];
    const connections = new Map<string, Connection<Entity>>();
    if (parents.length === 0) {
      return connections;
    }

    const limits: PageLimits = {
      first: this.paginationService.readCount(pagination.first),
      last: this.paginationService.readCount(pagination.last),
    };
    const through = this.paginationService.readCount(pagination.throughIndex);
    const bounds = await this.findCursorPositions(query, parents, pagination);
    const [counts, rows] = await Promise.all([
      this.countPartitions(query, parents, { bounds, through }),
      this.loadPartitionPages(query, parents, { bounds, limits, through }),
    ]);

    const rowsByParent = new Map<string, Entity[]>();
    for (const row of rows) {
      const parentId = query.parentOf(row);
      if (parentId !== undefined) {
        rowsByParent.set(parentId, [
          ...(rowsByParent.get(parentId) ?? []),
          row,
        ]);
      }
    }
    for (const parentId of parents) {
      connections.set(
        parentId,
        this.assembleConnection(rowsByParent.get(parentId) ?? [], {
          after: bounds.after?.parentId === parentId ? bounds.after : null,
          before: bounds.before?.parentId === parentId ? bounds.before : null,
          counts: counts.get(parentId) ?? EMPTY_PARTITION_COUNTS,
          limits,
        }),
      );
    }
    return connections;
  }
}
