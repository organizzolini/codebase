import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The most paths `findPaths` returns unless told otherwise. */
export const DEFAULT_PATH_LIMIT = 100;

/** The most edges in a path `findPaths` returns unless told otherwise. */
export const DEFAULT_PATH_MAXIMUM_DEPTH = 16;

/** An edge row's columns as a graph edge. */
export const graphEdgeSchema = z.object({
  label: z.coerce.string().nullable(),
  source: z.union([z.number(), z.string()]),
  target: z.union([z.number(), z.string()]),
  weight: z.coerce.number().nullable(),
});

/** A node entity that cannot be walked: it has no directed edge, or no single key. */
export class GraphRepositoryError extends Error {
  override name = "GraphRepositoryError";
}

/** The entity generates no edge, and none was chosen. */
export const graphRepositoryNoEdgeMessage = (entity: string): string =>
  `${entity} has no @Graph({ edge, nodes }) to walk; declare the edge on the node entity, or choose one with withEdges.`;

/** The entity has no single primary key to walk by. */
export const graphRepositoryNoKeyMessage = (entity: string): string =>
  `${entity} needs exactly one numeric or text primary key to be walked.`;

/** An undirected graph has no direction, so no above or below. */
export const graphRepositoryUndirectedMessage = (entity: string): string =>
  `${entity} is an undirected @Graph, which has no parents or children; set directed: true.`;
