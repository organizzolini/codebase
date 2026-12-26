import { Injectable } from "@nestjs/common";

import type { GraphQLData } from "../graphql-server/graphql-server.types";
import type { Attribute } from "../query-outputs/query-outputs-attributes.entities";

/**
 * Replaces the roots a query groups or sorts by with their attributes.
 */
@Injectable()
export class QueryRootsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The attributes of a root, in its order; none for anything else. */
  private childrenOfRoot(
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

  // 🌎 Public Methods

  /**
   * Replaces each root in the levels with its attributes, once each.
   * A root has no parents and is named in others'.
   */
  public expandRoots(
    levels: readonly string[],
    attributes: readonly GraphQLData<Pick<Attribute, "parents" | "slug">>[],
  ): string[] {
    const expanded = levels.flatMap((level) => {
      const children = this.childrenOfRoot(level, attributes);

      return children.length > 0 ? children : [level];
    });

    return [...new Set(expanded)];
  }
}
