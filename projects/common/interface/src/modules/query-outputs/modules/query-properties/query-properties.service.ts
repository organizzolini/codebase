import { Injectable } from "@nestjs/common";

import type { GraphQLData } from "../../../graphql-server/graphql-server.types";
import type { Attribute } from "../../query-outputs-attributes.entities";

/**
 * Finds where in a grouping a property of an attribute acts.
 */
@Injectable()
export class QueryPropertiesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The index of the outermost facet fixing a slug: the slug itself, or an
   * attribute listing it. Undefined when none does.
   */
  public facetOf(
    slug: string,
    facets: readonly string[],
    attributes: readonly GraphQLData<Pick<Attribute, "properties" | "slug">>[],
  ): number | undefined {
    const fixing = new Set([
      slug,
      ...attributes
        .filter(({ properties }) => properties?.includes(slug))
        .map((attribute) => attribute.slug),
    ]);
    const index = facets.findIndex((facet) => fixing.has(facet));

    return index === -1 ? undefined : index;
  }
}
