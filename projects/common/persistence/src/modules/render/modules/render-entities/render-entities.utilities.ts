import {
  generatedEdgeOf,
  generatedNamesOf,
  generateEdgeEntity,
} from "./modules/render-entities-generated/render-entities-generated.utilities";
import {
  edgeDeclarationsOf,
  edgeRecordOf,
  singleEdgeProperty,
} from "./modules/render-entities-generated/render-entities-records.utilities";
import {
  RenderEntitiesEdgeError,
  renderEntitiesEdgeKindsMessage,
  renderEntitiesEdgeMissingMessage,
  renderEntitiesEdgeNoKindMessage,
} from "./render-entities.constants";

import type {
  GraphEdgeDeclaration,
  GraphEdgeMetadata,
  GraphEdgeOptions,
  GraphEdgeRole,
  GraphEntity,
  GraphGeneratedNames,
  GraphGeneratedOptions,
} from "./render-entities.types";

// 🌎 Public Functions

/** Marks a directed acyclic graph. With `edge` and `nodes`, it generates the edge entity. */
export function DirectedAcyclicGraph(
  names?: Partial<GraphGeneratedNames>,
): ClassDecorator {
  return declareGraph(
    { directed: true, kind: "directed-acyclic-graph" },
    generatedNamesOf(names ?? {}, "@DirectedAcyclicGraph"),
  );
}

/**
 * The one `@DirectedAcyclicGraph()` or `@Graph()` declaration `entity` carries, up the class chain.
 * @throws RenderEntitiesEdgeError when it carries none, or both.
 */
export function getGraphEdgeDeclaration(
  entity: GraphEntity,
): GraphEdgeDeclaration {
  const [declaration, ...others] = edgeDeclarationsOf(entity);
  if (declaration === undefined) {
    throw new RenderEntitiesEdgeError(
      renderEntitiesEdgeNoKindMessage(entity.name),
    );
  }
  if (others.length > 0) {
    throw new RenderEntitiesEdgeError(
      renderEntitiesEdgeKindsMessage(entity.name),
    );
  }
  return declaration;
}

/**
 * Describes `source` by its decorators, or its generated edge's.
 * @throws RenderEntitiesEdgeError on bad decorators.
 */
export function getGraphEdgeMetadata(source: GraphEntity): GraphEdgeMetadata {
  const entity = generatedEdgeOf(source)?.edge ?? source;
  const declaration = getGraphEdgeDeclaration(entity);
  const labelColumn = singleEdgeProperty(entity, "GraphLabel");
  const weightColumn = singleEdgeProperty(entity, "GraphWeight");

  return {
    directed: declaration.directed,
    kind: declaration.kind,
    sourceColumn: requiredEdgeProperty(entity, "GraphSource"),
    targetColumn: requiredEdgeProperty(entity, "GraphTarget"),
    ...(labelColumn === undefined ? {} : { labelColumn }),
    ...(weightColumn === undefined ? {} : { weightColumn }),
  };
}

/** Marks a graph, directed unless `directed` is false. With `edge` and `nodes`, it generates the edge entity. */
export function Graph(
  options: GraphEdgeOptions | GraphGeneratedOptions = {},
): ClassDecorator {
  return declareGraph(
    { directed: options.directed ?? true, kind: "graph" },
    generatedNamesOf(options, "@Graph"),
  );
}

/** Marks a property as the label of each edge, optionally. */
export function GraphLabel(): PropertyDecorator {
  return edgePropertyDecorator("GraphLabel");
}

/** Marks a property as the source endpoint of each edge. */
export function GraphSource(): PropertyDecorator {
  return edgePropertyDecorator("GraphSource");
}

/** Marks a property as the target endpoint of each edge. */
export function GraphTarget(): PropertyDecorator {
  return edgePropertyDecorator("GraphTarget");
}

/** Marks a property as the weight of each edge, optionally. */
export function GraphWeight(): PropertyDecorator {
  return edgePropertyDecorator("GraphWeight");
}

// 🔏 Private Functions

/**
 * A class decorator that records `declaration` on the decorated class, then
 * generates its edge entity when `names` asks for one.
 */
function declareGraph(
  declaration: GraphEdgeDeclaration,
  names: GraphGeneratedNames | undefined,
): ClassDecorator {
  return (target: object): void => {
    edgeRecordOf(target).declarations.push(declaration);
    if (names !== undefined && isClass(target)) {
      generateEdgeEntity(target, names, declaration);
    }
  };
}

/** A property decorator that names the property under `role` on its class. */
function edgePropertyDecorator(role: GraphEdgeRole): PropertyDecorator {
  return (target: object, propertyKey: string | symbol): void => {
    edgeRecordOf(target.constructor).properties[role].push(String(propertyKey));
  };
}

/** Whether `value` is a class, not the `Function.prototype` that ends every class chain. */
function isClass(value: unknown): value is GraphEntity {
  return typeof value === "function" && value !== Function.prototype;
}

/**
 * The one property under `role`, which an edge must have.
 * @throws RenderEntitiesEdgeError when none, or several, are marked.
 */
function requiredEdgeProperty(
  entity: GraphEntity,
  role: GraphEdgeRole,
): string {
  const only = singleEdgeProperty(entity, role);
  if (only === undefined) {
    throw new RenderEntitiesEdgeError(
      renderEntitiesEdgeMissingMessage(entity.name, role),
    );
  }
  return only;
}
