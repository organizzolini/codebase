import { Injectable } from "@nestjs/common";

import { RenderOptionsColumnsService } from "../render-options/modules/render-options-columns/render-options-columns.service";

import { RenderEntitiesGeneratedService } from "./modules/render-entities-generated/render-entities-generated.service";
import {
  COMMAND_OF_KIND,
  DECORATOR_OF_KIND,
  renderEntitiesEdgeWrongKindMessage,
  RenderEntitiesError,
  renderEntitiesNoEdgeMessage,
  renderEntitiesNoEdgeTableMessage,
  renderEntitiesSeveralEdgesMessage,
} from "./render-entities.constants";
import {
  createGraphDataSource,
  entityColumnNames,
  entityTableName,
  getGraphEdgeDeclaration,
  getGraphEdgeMetadata,
  importEntityClasses,
  listGraphEdgeEntities,
  pickTreeCandidate,
  resolveEntityFiles,
  treeCandidates,
} from "./render-entities.utilities";

import type { PostgresConnection } from "../../../postgresql/postgresql.types";
import type {
  GraphFilter,
  GraphPlan,
  GraphSort,
} from "../render-options/render-options.types";
import type {
  GraphEdgeCandidate,
  GraphEdgeKind,
  GraphEdgeMetadata,
  GraphEdgePick,
  GraphEdgeTarget,
  GraphEntity,
  GraphTreePick,
  GraphTreeTarget,
} from "./render-entities.types";
import type { DataSource, NamingStrategyInterface } from "typeorm";

/**
 * Finds the entity files a graph command's `--entities` globs name, imports
 * their entity classes, and builds the data source over them.
 */
@Injectable()
export class RenderEntitiesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly columns: RenderOptionsColumnsService,
    private readonly generated: RenderEntitiesGeneratedService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The one of `named` of one of `kinds`.
   * @throws RenderEntitiesError when none, or several, is.
   */
  private drawnEdge(
    named: readonly [GraphEdgeCandidate, ...GraphEdgeCandidate[]],
    command: string,
    kinds: readonly GraphEdgeKind[],
  ): GraphEdgeCandidate {
    const drawn = named.filter((candidate) => kinds.includes(candidate.kind));
    const [only, ...others] = drawn;
    if (only === undefined) {
      throw new RenderEntitiesError(
        renderEntitiesEdgeWrongKindMessage(
          this.tableNames(named),
          command,
          COMMAND_OF_KIND[named[0].kind],
        ),
      );
    }
    if (others.length > 0) {
      throw new RenderEntitiesError(
        renderEntitiesSeveralEdgesMessage(
          kinds.map((kind) => DECORATOR_OF_KIND[kind]),
          this.tableNames(drawn),
        ),
      );
    }
    return only;
  }

  /** The graph entities among `entities`, each with kind and table; a generated edge is listed under its graph's table. */
  private edgeCandidates(
    entities: readonly GraphEntity[],
    namingStrategy: NamingStrategyInterface,
  ): GraphEdgeCandidate[] {
    const candidates: GraphEdgeCandidate[] = [];
    for (const entity of listGraphEdgeEntities(entities)) {
      candidates.push({
        entity: this.generated.generatedEdge(entity)?.edge ?? entity,
        kind: getGraphEdgeDeclaration(entity).kind,
        tableName: entityTableName(entity, namingStrategy),
      });
    }
    return candidates;
  }

  /**
   * The edge entities `table` names, or all of them without it.
   * @throws RenderEntitiesError when there are none.
   */
  private namedEdges(
    candidates: readonly GraphEdgeCandidate[],
    table: string | undefined,
    globs: readonly string[],
  ): [GraphEdgeCandidate, ...GraphEdgeCandidate[]] {
    const named =
      table === undefined
        ? candidates
        : candidates.filter((candidate) => candidate.tableName === table);
    const [first, ...rest] = named;
    if (first !== undefined) return [first, ...rest];

    throw new RenderEntitiesError(
      table === undefined
        ? renderEntitiesNoEdgeMessage(globs)
        : renderEntitiesNoEdgeTableMessage(table, this.tableNames(candidates)),
    );
  }

  /** The one edge entity of `kinds` the command draws; `table` picks among several. */
  private pickEdgeCandidate(
    candidates: readonly GraphEdgeCandidate[],
    {
      command,
      globs,
      kinds,
      table,
    }: {
      readonly command: string;
      readonly globs: readonly string[];
      readonly kinds: readonly GraphEdgeKind[];
      readonly table: string | undefined;
    },
  ): GraphEdgeCandidate {
    const named = this.namedEdges(candidates, table, globs);
    return this.drawnEdge(named, command, kinds);
  }

  /** The table name of each candidate, in order. */
  private tableNames(candidates: readonly GraphEdgeCandidate[]): string[] {
    return candidates.map((candidate) => candidate.tableName);
  }

  // 🌎 Public Methods

  /**
   * Passes when every filter and sort names a column `entity` declares, before
   * connecting.
   * @throws RenderOptionsError naming the first missing column.
   */
  assertColumns(
    entity: GraphEntity,
    filters: readonly GraphFilter[],
    sorts: readonly GraphSort[],
  ): void {
    this.columns.assertGraphColumnNames(
      entityColumnNames(entity),
      filters,
      sorts,
    );
  }

  /** A data source over `entities` on `connection`, which it does not open. */
  createDataSource(
    connection: PostgresConnection,
    entities: readonly GraphEntity[],
  ): DataSource {
    return createGraphDataSource(
      connection,
      this.generated.withGeneratedEdges(entities),
    );
  }

  /**
   * How `entity` is described by its `@DirectedAcyclicGraph` or `@Graph` decorators.
   * @throws RenderEntitiesEdgeError on a missing, conflicting, or repeated decorator.
   */
  describeEdge(entity: GraphEntity): GraphEdgeMetadata {
    return getGraphEdgeMetadata(
      this.generated.generatedEdge(entity)?.edge ?? entity,
    );
  }

  /** Imports the files the globs name and returns the entity classes they define. */
  async load(globs: readonly string[]): Promise<GraphEntity[]> {
    return importEntityClasses(resolveEntityFiles(globs));
  }

  /** The `@DirectedAcyclicGraph` or `@Graph` entity of one of `kinds` that the command draws; `table` picks among several. */
  pickEdge({
    command,
    entities,
    globs,
    kinds,
    namingStrategy,
    table,
  }: GraphEdgePick): GraphEntity {
    return this.pickEdgeCandidate(
      this.edgeCandidates(entities, namingStrategy),
      {
        command,
        globs,
        kinds,
        table,
      },
    ).entity;
  }

  /**
   * The `@Tree` entity the command reads; `table` picks among several.
   * @throws RenderEntitiesError when none, or several without `table`, match.
   */
  pickTree({
    entities,
    globs,
    namingStrategy,
    table,
  }: GraphTreePick): GraphEntity {
    return pickTreeCandidate(
      treeCandidates(entities, namingStrategy),
      table,
      globs,
    ).entity;
  }

  /**
   * Imports the entities, picks the one edge entity of `kinds` to draw, and
   * checks its columns, before any connection opens.
   */
  async prepareEdge(
    plan: GraphPlan,
    {
      command,
      kinds,
    }: { readonly command: string; readonly kinds: readonly GraphEdgeKind[] },
  ): Promise<GraphEdgeTarget> {
    const entities = await this.load(plan.entities);
    const dataSource = this.createDataSource(plan.connection, entities);
    const picked = this.pickEdge({
      command,
      entities,
      globs: plan.entities,
      kinds,
      namingStrategy: dataSource.namingStrategy,
      table: plan.table,
    });
    this.assertColumns(picked, plan.filters, plan.sorts);
    return { dataSource, picked };
  }

  /**
   * Imports the entities, picks the `@Tree` entity to draw, and checks its
   * columns, before any connection opens.
   */
  async prepareTree(plan: GraphPlan): Promise<GraphTreeTarget> {
    const entities = await this.load(plan.entities);
    const dataSource = this.createDataSource(plan.connection, entities);
    const picked = this.pickTree({
      entities,
      globs: plan.entities,
      namingStrategy: dataSource.namingStrategy,
      table: plan.table,
    });
    this.assertColumns(picked, plan.filters, plan.sorts);
    return { dataSource, picked };
  }

  /**
   * The absolute path of each file the globs name.
   * @throws RenderEntitiesError naming a glob that matches no file.
   */
  resolveFiles(globs: readonly string[]): string[] {
    return resolveEntityFiles(globs);
  }
}
