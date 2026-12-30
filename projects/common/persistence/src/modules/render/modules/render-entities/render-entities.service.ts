import { globSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { Injectable } from "@nestjs/common";
import {
  DataSource,
  getMetadataArgsStorage as getMetadataArgumentsStorage,
} from "typeorm";

import { postgresDataSourceOptions } from "../../../postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import { RenderOptionsColumnsService } from "../render-options/modules/render-options-columns/render-options-columns.service";

import { RenderEntitiesGeneratedService } from "./modules/render-entities-generated/render-entities-generated.service";
import { withGeneratedEdges } from "./modules/render-entities-generated/render-entities-generated.utilities";
import {
  classChain,
  edgeDeclarationsOf,
} from "./modules/render-entities-generated/render-entities-records.utilities";
import {
  COMMAND_OF_KIND,
  DECORATOR_OF_KIND,
  renderEntitiesEdgeWrongKindMessage,
  RenderEntitiesError,
  renderEntitiesGlobMessage,
  renderEntitiesNoEdgeMessage,
  renderEntitiesNoEdgeTableMessage,
  renderEntitiesNoTableMessage,
  renderEntitiesNoTreeMessage,
  renderEntitiesSeveralEdgesMessage,
  renderEntitiesSeveralTreesMessage,
} from "./render-entities.constants";
import {
  getGraphEdgeDeclaration,
  getGraphEdgeMetadata,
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
  GraphTreeCandidate,
  GraphTreePick,
  GraphTreeTarget,
} from "./render-entities.types";
import type { NamingStrategyInterface } from "typeorm";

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
    for (const entity of this.edgeEntities(entities)) {
      candidates.push({
        entity: this.generated.generatedEdge(entity)?.edge ?? entity,
        kind: getGraphEdgeDeclaration(entity).kind,
        tableName: this.tableName(entity, namingStrategy),
      });
    }
    return candidates;
  }

  /** Whether `value` is a class carrying `@Entity`, which TypeORM registers. */
  private isEntityClass(value: unknown): value is GraphEntity {
    return getMetadataArgumentsStorage().tables.some(
      (table) => table.target === value,
    );
  }

  /** Whether `value` is an object, such as a module namespace, whose values can be read. */
  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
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

  /** The unqualified table `entity` maps to under `namingStrategy`, read from its `@Entity`. */
  private tableName(
    entity: GraphEntity,
    namingStrategy: NamingStrategyInterface,
  ): string {
    const [table] = getMetadataArgumentsStorage().filterTables(entity);
    return namingStrategy.tableName(entity.name, table?.name);
  }

  /** The table name of each candidate, in order. */
  private tableNames(
    candidates: readonly (GraphEdgeCandidate | GraphTreeCandidate)[],
  ): string[] {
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
      this.columnNames(entity),
      filters,
      sorts,
    );
  }

  /**
   * The property names of the columns `entity` declares or inherits, read from
   * decorator metadata before connecting, so `--filter` and `--sort` can name
   * them.
   */
  columnNames(entity: GraphEntity): string[] {
    const { columns } = getMetadataArgumentsStorage();
    const names = new Set<string>();
    for (const target of classChain(entity)) {
      for (const column of columns) {
        if (column.target === target) names.add(column.propertyName);
      }
    }
    return [...names];
  }

  /**
   * A data source over `entities` on `connection`, which it does not open. Built
   * from the shared Postgres options, so synchronize stays off.
   */
  createDataSource(
    connection: PostgresConnection,
    entities: readonly GraphEntity[],
  ): DataSource {
    return new DataSource(
      postgresDataSourceOptions(connection, {
        entities: withGeneratedEdges(entities),
        migrations: [],
      }),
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

  /**
   * The classes among `entities` that carry `@DirectedAcyclicGraph()` or
   * `@Graph()`, inherited or declared, other than the edge entities they generated.
   */
  edgeEntities(entities: readonly GraphEntity[]): GraphEntity[] {
    const edges: GraphEntity[] = [];
    for (const entity of entities) {
      if (this.generated.generatedEdge(entity)?.edge === entity) continue;
      if (edgeDeclarationsOf(entity).length > 0) edges.push(entity);
    }
    return edges;
  }

  /**
   * The entity classes `files` define, imported through the module loader, whose
   * swc hook compiles TypeScript. A class counts when it carries `@Entity`.
   */
  async importEntityClasses(files: readonly string[]): Promise<GraphEntity[]> {
    const entities = new Set<GraphEntity>();

    for (const file of files) {
      const exported: unknown = await import(pathToFileURL(file).href);
      const values = this.isRecord(exported) ? Object.values(exported) : [];
      for (const value of values) {
        if (this.isEntityClass(value)) {
          entities.add(value);
        }
      }
    }

    return [...entities];
  }

  /** Imports the files the globs name and returns the entity classes they define. */
  async load(globs: readonly string[]): Promise<GraphEntity[]> {
    return this.importEntityClasses(this.resolveFiles(globs));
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
    const candidates = this.treeCandidates(entities, namingStrategy);
    const picked =
      table === undefined
        ? candidates
        : candidates.filter((candidate) => candidate.tableName === table);

    const [only, ...others] = picked;
    if (only === undefined) {
      throw new RenderEntitiesError(
        table === undefined
          ? renderEntitiesNoTreeMessage(globs)
          : renderEntitiesNoTableMessage(table, this.tableNames(candidates)),
      );
    }
    if (others.length > 0) {
      throw new RenderEntitiesError(
        renderEntitiesSeveralTreesMessage(this.tableNames(picked)),
      );
    }
    return only.entity;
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
   * The absolute path of every file the globs name, sorted and without repeats.
   * @throws RenderEntitiesError naming the first glob that matches no file.
   */
  resolveFiles(globs: readonly string[]): string[] {
    const files = new Set<string>();

    for (const glob of globs) {
      const matches = globSync(glob, { cwd: process.cwd() });
      if (matches.length === 0) {
        throw new RenderEntitiesError(renderEntitiesGlobMessage(glob));
      }
      for (const match of matches) files.add(path.resolve(match));
    }

    return [...files].toSorted();
  }

  /**
   * The `@Tree` entities among `entities`, and those whose generated `@Graph`
   * edge joins their own rows, each with its table under `namingStrategy`.
   */
  treeCandidates(
    entities: readonly GraphEntity[],
    namingStrategy: NamingStrategyInterface,
  ): GraphTreeCandidate[] {
    const trees = getMetadataArgumentsStorage().trees.flatMap((tree) => {
      const entity = entities.find((candidate) => candidate === tree.target);
      return entity === undefined ? [] : [entity];
    });
    const graphs: GraphEntity[] = [];
    for (const entity of entities) {
      const generated = this.generated.generatedEdge(entity);
      if (generated?.graph === entity && generated.nodes === entity) {
        graphs.push(entity);
      }
    }

    return [...new Set([...trees, ...graphs])].map((entity) => ({
      entity,
      tableName: this.tableName(entity, namingStrategy),
    }));
  }
}
