// 🔐 Private Constants

// 🔑 Public Constants

/** A node entity that cannot be walked: it declares no generated `@Graph` edge, or an undirected one. */
export class GraphRepositoryError extends Error {
  override name = "GraphRepositoryError";
}

/** The entity declares no generated edge to walk. */
export const graphRepositoryNoEdgeMessage = (entity: string): string =>
  `${entity} has no @Graph({ edge, nodes }) to walk; declare the edge on the node entity.`;

/** The entity has no single primary key to walk by. */
export const graphRepositoryNoKeyMessage = (entity: string): string =>
  `${entity} needs exactly one numeric or text primary key to be walked.`;

/** A walk started from a node that is not stored. */
export const graphRepositoryNotFoundMessage = (entity: string): string =>
  `No ${entity} row to start the walk from.`;

/** An undirected graph has no direction, so no above or below. */
export const graphRepositoryUndirectedMessage = (entity: string): string =>
  `${entity} is an undirected @Graph, which has no parents or children; set directed: true.`;
