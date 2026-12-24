import { Injectable } from "@nestjs/common";

import {
  generatedEdgeOf,
  isGraphEntity,
} from "../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";
import { getGraphEdgeMetadata } from "../render/modules/render-entities/render-entities.utilities";

import {
  GraphRepositoryError,
  graphRepositoryNoEdgeMessage,
  graphRepositoryNoKeyMessage,
  graphRepositoryUndirectedMessage,
} from "./graph-repository.constants";
import { GraphTreesService } from "./modules/graph-trees/graph-trees.service";
import { GraphWalksService } from "./modules/graph-walks/graph-walks.service";

import type {
  GraphEdgeMetadata,
  GraphEntity,
} from "../render/modules/render-entities/render-entities.types";
import type {
  GraphContext,
  GraphKey,
  GraphNavigation,
  GraphRepository,
} from "./graph-repository.types";
import type {
  DataSource,
  EntityTarget,
  ObjectLiteral,
  Repository,
} from "typeorm";

/**
 * Builds the repository of a `@Graph` node entity, with the walks added.
 */
@Injectable()
export class GraphRepositoryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly graphTreesService: GraphTreesService,
    private readonly graphWalksService: GraphWalksService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What a walk over `repository` needs: both repositories, the key, and the quoted names. */
  private describe<Node extends ObjectLiteral>(
    repository: Repository<Node>,
    edge: GraphEntity,
    { directed, sourceColumn, targetColumn }: GraphEdgeMetadata,
  ): GraphContext<Node> {
    const { name, primaryColumns, tablePath } = repository.metadata;
    if (!directed) {
      throw new GraphRepositoryError(graphRepositoryUndirectedMessage(name));
    }
    const noKeyMessage = graphRepositoryNoKeyMessage(name);
    const [key, ...otherKeys] = primaryColumns;
    if (key === undefined || otherKeys.length > 0) {
      throw new GraphRepositoryError(noKeyMessage);
    }
    const { driver } = repository.manager.dataSource;
    const quote = (path: string): string =>
      path
        .split(".")
        .map((part) => driver.escape(part))
        .join(".");

    return {
      down: [sourceColumn, targetColumn],
      edge,
      edges: repository.manager.getRepository<Record<string, GraphKey>>(edge),
      key,
      name,
      nodeKeyColumn: quote(key.databaseName),
      nodeTable: quote(tablePath),
      noKeyMessage,
      quote,
      repository,
      up: [targetColumn, sourceColumn],
    };
  }

  /** The generated edge of `entity`. */
  private edgeOf(
    entity: EntityTarget<ObjectLiteral>,
    name: string,
  ): GraphEntity {
    const generated = isGraphEntity(entity)
      ? generatedEdgeOf(entity)
      : undefined;
    if (generated === undefined) {
      throw new GraphRepositoryError(graphRepositoryNoEdgeMessage(name));
    }

    return generated.edge;
  }

  /** The counts and query builders of the walks. */
  private queriesOf<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
  ): Pick<
    GraphNavigation<Node>,
    | "countAncestors"
    | "countDescendants"
    | "createAncestorsQueryBuilder"
    | "createDescendantsQueryBuilder"
  > {
    const { down, up } = context;
    const names = { alias: "node", closureAlias: "closure" };
    const walks = this.graphWalksService;

    return {
      countAncestors: async (nodes) =>
        walks.walk(context, nodes, { ...names, step: up }).getCount(),
      countDescendants: async (nodes) =>
        walks.walk(context, nodes, { ...names, step: down }).getCount(),
      createAncestorsQueryBuilder: (alias, closureAlias, nodes) =>
        walks.walk(context, nodes, { alias, closureAlias, step: up }),
      createDescendantsQueryBuilder: (alias, closureAlias, nodes) =>
        walks.walk(context, nodes, { alias, closureAlias, step: down }),
    };
  }

  /** The parents, children, siblings and ancestry of a node. */
  private relativesOf<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
  ): Pick<
    GraphNavigation<Node>,
    | "getAncestors"
    | "getChildren"
    | "getDescendants"
    | "getLeaves"
    | "getParents"
    | "getRoots"
    | "getSiblings"
    | "isAncestor"
  > {
    const { down, up } = context;
    const walks = this.graphWalksService;

    return {
      getAncestors: async (nodes, options) =>
        walks.findOthers(context, nodes, { options, step: up }),
      getChildren: async (nodes, options) => {
        const own = walks.keysOf(context, nodes);
        const children = await walks.adjacent(context, own, down);

        return walks.nodesOf(context, children, options);
      },
      getDescendants: async (nodes, options) =>
        walks.findOthers(context, nodes, { options, step: down }),
      getLeaves: async (options) => walks.withoutStep(context, down, options),
      getParents: async (nodes, options) => {
        const own = walks.keysOf(context, nodes);
        const parents = await walks.adjacent(context, own, up);

        return walks.nodesOf(context, parents, options);
      },
      getRoots: async (options) => walks.withoutStep(context, up, options),
      getSiblings: async (nodes, options) => {
        const own = walks.keysOf(context, nodes);
        const parents = await walks.adjacent(context, own, up);
        const siblings = await walks.adjacent(context, parents, down);

        return walks.nodesOf(
          context,
          siblings.filter((sibling) => !own.includes(sibling)),
          options,
        );
      },
      isAncestor: async (ancestor, descendant) => {
        const below = walks.keyOf(context, descendant);
        if (walks.keyOf(context, ancestor) === below) return false;

        return walks
          .walk(context, ancestor, {
            alias: "node",
            closureAlias: "closure",
            step: down,
          })
          .andWhere(`node.${context.key.propertyName} = :graphDescendant`, {
            graphDescendant: below,
          })
          .getExists();
      },
    };
  }

  /** The finds and trees of the walks, and the roots and leaves. */
  private searchesOf<Node extends ObjectLiteral>(
    context: GraphContext<Node>,
  ): Pick<
    GraphNavigation<Node>,
    | "findAncestors"
    | "findAncestorsTree"
    | "findDescendants"
    | "findDescendantsTree"
    | "findLeaves"
    | "findRoots"
    | "findTrees"
  > {
    const { down, up } = context;
    const trees = this.graphTreesService;
    const walks = this.graphWalksService;

    return {
      findAncestors: async (nodes, options) =>
        walks.find(context, nodes, { options, step: up }),
      findAncestorsTree: async (node, options) =>
        trees.findTree(context, node, {
          nest: (copy, parents) => Object.assign(copy, { parents }),
          options,
          step: up,
        }),
      findDescendants: async (nodes, options) =>
        walks.find(context, nodes, { options, step: down }),
      findDescendantsTree: async (node, options) =>
        trees.findTree(context, node, {
          nest: (copy, children) => Object.assign(copy, { children }),
          options,
          step: down,
        }),
      findLeaves: async (options) => walks.withoutStep(context, down, options),
      findRoots: async (options) => walks.withoutStep(context, up, options),
      findTrees: async (options) => trees.findTrees(context, options),
    };
  }

  // 🌎 Public Methods

  /**
   * A `@Graph` node entity's repository with `TreeRepository`'s walks, plus `getParents`, `getChildren`, `getSiblings` and `isAncestor`.
   * @throws GraphRepositoryError when `entity` has no directed edge.
   */
  public create<Node extends ObjectLiteral>(
    dataSource: DataSource,
    entity: EntityTarget<Node>,
  ): GraphRepository<Node> {
    const repository = dataSource.getRepository(entity);
    const edge = this.edgeOf(entity, repository.metadata.name);
    const metadata = getGraphEdgeMetadata(edge);
    const context = this.describe(repository, edge, metadata);

    return repository.extend<GraphNavigation<Node>>({
      ...this.queriesOf(context),
      ...this.searchesOf(context),
      ...this.relativesOf(context),
    });
  }
}
