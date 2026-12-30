import { Injectable } from "@nestjs/common";

import { ConditionOperator } from "../query-inputs/query-inputs.entities";

import type { GraphQLData } from "../graphql-server/graphql-server.types";
import type { FilterNodeValue } from "../query-inputs/query-inputs.types";
import type { Attribute } from "../query-outputs/query-outputs-attributes.entities";
import type { FilterRow } from "./query-roots.types";

/**
 * Replaces the roots a query groups, sorts or filters by with their attributes.
 */
@Injectable()
export class QueryRootsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** `ANY` on a root; an exception none lists stays on the first, to be refused. */
  private anyOfRoot(
    { field, values }: NonNullable<FilterNodeValue["condition"]>,
    attributes: readonly FilterRow[],
  ): FilterNodeValue | undefined {
    const listing = this.childrenOfRoot(field, attributes).flatMap((slug) => {
      const isFilterable = attributes.some(
        (row) => row.slug === slug && row.isFilterable,
      );
      const listed = new Set(
        attributes
          .filter(({ parents }) =>
            parents.some((parent) => parent.slug === slug),
          )
          .map((row) => row.slug),
      );

      return isFilterable && listed.size > 0 ? [{ listed, slug }] : [];
    });

    if (listing.length === 0) return undefined;

    const unknown = values.filter(
      (value) => !listing.some(({ listed }) => listed.has(value)),
    );
    const any = {
      or: listing.map(({ slug }, index) => ({
        condition: {
          field: slug,
          operator: ConditionOperator.ANY,
          values: index === 0 ? unknown : [],
        },
      })),
    };
    const hidden = listing.flatMap(({ listed, slug }) => {
      const own = values.filter((value) => listed.has(value));
      const is = { field: slug, operator: ConditionOperator.IS, values: own };

      return own.length > 0 ? [{ not: { condition: is } }] : [];
    });

    return hidden.length > 0 ? { and: [any, ...hidden] } : any;
  }

  /** The attributes of a root, in its order; none for anything else. */
  private childrenOfRoot(
    facet: string,
    attributes: readonly GraphQLData<Pick<Attribute, "parents" | "slug">>[],
  ): string[] {
    const isRoot = attributes.some(
      ({ parents, slug }) => slug === facet && parents.length === 0,
    );
    if (!isRoot) return [];

    return attributes
      .flatMap(({ parents, slug }) =>
        parents
          .filter((parent) => parent.slug === facet)
          .map(({ order }) => ({ order, slug })),
      )
      .toSorted((left, right) => left.order - right.order)
      .map(({ slug }) => slug);
  }

  // 🌎 Public Methods

  /** Rewrites each `ANY` on a root in a filter tree as its attributes. */
  public expandRootFilters(
    node: FilterNodeValue,
    attributes: readonly FilterRow[],
  ): FilterNodeValue {
    if (node.and) {
      return {
        and: node.and.map((child) => this.expandRootFilters(child, attributes)),
      };
    }
    if (node.or) {
      return {
        or: node.or.map((child) => this.expandRootFilters(child, attributes)),
      };
    }
    if (node.not) return { not: this.expandRootFilters(node.not, attributes) };
    if (node.condition?.operator !== ConditionOperator.ANY) return node;

    return this.anyOfRoot(node.condition, attributes) ?? node;
  }

  /**
   * Replaces each root in the facets with its attributes, once each.
   * A root has no parents and is named in others'.
   */
  public expandRoots(
    facets: readonly string[],
    attributes: readonly GraphQLData<Pick<Attribute, "parents" | "slug">>[],
  ): string[] {
    const expanded = facets.flatMap((facet) => {
      const children = this.childrenOfRoot(facet, attributes);

      return children.length > 0 ? children : [facet];
    });

    return [...new Set(expanded)];
  }
}
