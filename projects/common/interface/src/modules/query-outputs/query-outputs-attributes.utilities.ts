import type { GraphQLData } from "../graphql-server/graphql-server.types";
import type { Attribute } from "./query-outputs-attributes.entities";

// 🌳 Roots

/**
 * Replaces each root in a grouping or sorting with its attributes, in order,
 * listing each level once. A root has no parents and is named in others'.
 */
export function expandRoots(
  levels: readonly string[],
  attributes: readonly GraphQLData<Pick<Attribute, "parents" | "slug">>[],
): string[] {
  const expanded = levels.flatMap((level) => {
    const children = childrenOfRoot(level, attributes);

    return children.length > 0 ? children : [level];
  });

  return [...new Set(expanded)];
}

/** The attributes of a root, in its order; none for anything else. */
function childrenOfRoot(
  level: string,
  attributes: readonly GraphQLData<Pick<Attribute, "parents" | "slug">>[],
): string[] {
  const isRoot = attributes.some(
    ({ parents, slug }) => slug === level && !parents?.length,
  );
  if (!isRoot) return [];

  return attributes
    .flatMap(({ parents, slug }) =>
      (parents ?? [])
        .filter((parent) => parent.slug === level)
        .map(({ order }) => ({ order, slug })),
    )
    .toSorted((left, right) => left.order - right.order)
    .map(({ slug }) => slug);
}
