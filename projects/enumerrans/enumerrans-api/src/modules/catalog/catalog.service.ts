import { Injectable } from "@nestjs/common";

import {
  FIELDS,
  GROUPS,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
} from "@codebase/interface";

import { ViewsService } from "../views/views.service";

import type { CatalogEntity } from "./catalog.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the catalog from the constants `enumerrans-core` defines, the source
 * `enumerrans-cli` writes the database from.
 */
@Injectable()
export class CatalogService {
  // 🏗 Dependency Injection

  constructor(private readonly viewsService: ViewsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The tags some group names, as its root or a filter; no other is listed. */
  private servedTags(): GraphQLData<CatalogEntity>["tags"] {
    const served = new Set<string>(
      GROUPS.flatMap(({ slug, tags = [] }) => [slug, ...tags]),
    );

    return TAGS.filter(({ slug }) => served.has(slug)).map(
      ({ name, note, oeis, parents, rank, slug }) => ({
        name,
        note,
        oeis: [...oeis],
        parents: [...parents],
        rank,
        slug,
      }),
    );
  }

  // 🌎 Public Methods

  /** Every group, tag, field, measure, metric, OEIS sequence and view. */
  public catalog(): GraphQLData<CatalogEntity> {
    return {
      fields: FIELDS.map(({ name, note, oeis, slug }) => ({
        name,
        note,
        oeis: [...oeis],
        slug,
      })),
      groups: GROUPS.map(
        ({
          field,
          isFilterable,
          isGroupable,
          isSelectable,
          isSortable,
          kind,
          name,
          note,
          rank,
          slug,
          width,
        }) => ({
          field: field ?? null,
          isFilterable,
          isGroupable,
          isSelectable,
          isSortable,
          kind,
          name,
          note,
          oeis: [
            ...(FIELDS.find((candidate) => candidate.slug === field)?.oeis ??
              // A tag group's slug is its root tag's.
              TAGS.find((candidate) => candidate.slug === slug)?.oeis ??
              []),
          ],
          rank,
          slug,
          width: width ?? null,
        }),
      ),
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFilters: GROUPING_MAXIMUM_FILTERS,
      },
      measures: MEASURES.map(({ icon, name, note, rank, slug, unit }) => ({
        icon,
        name,
        note,
        rank,
        slug,
        unit,
      })),
      metrics: METRICS.map(({ icon, name, note, rank, slug, unit }) => ({
        icon,
        name,
        note,
        rank,
        slug,
        unit,
      })),
      oeis: OEIS_SEQUENCES.map(({ id, name, note, rank }) => ({
        id,
        name,
        note,
        rank,
      })),
      tags: this.servedTags(),
      views: this.viewsService.list(),
    };
  }
}
