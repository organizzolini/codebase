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
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  QueryStrip,
} from "@codebase/interface";

import { ViewsService } from "../views/views.service";

import type { CatalogEntity } from "./catalog.entities";
import type { CatalogAttribute, GraphQLData } from "@codebase/interface";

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

  /**
   * One attribute per slug: groups, then fields, then the tags no group
   * shares a slug with. Each offers only the strips the API answers.
   */
  private attributes(): GraphQLData<CatalogAttribute>[] {
    const tagSlugs = new Set<string>(TAGS.map(({ slug }) => slug));
    const groupSlugs = new Set<string>(GROUPS.map(({ slug }) => slug));

    return [
      ...GROUPS.map(
        ({ isFilterable, isGroupable, isSelectable, name, note, slug }) => ({
          isDiscrete: true,
          isNumeric: false,
          name,
          note,
          operators: [ConditionOperator.IS],
          slug,
          strips: [
            ...(isFilterable ? [QueryStrip.FILTER] : []),
            ...(isGroupable ? [QueryStrip.GROUP] : []),
            ...(isSelectable && tagSlugs.has(slug) ? [QueryStrip.SELECT] : []),
          ],
        }),
      ),
      ...FIELDS.map(({ name, note, slug }) => ({
        isDiscrete: false,
        isNumeric: true,
        name,
        note,
        operators: [ConditionOperator.BETWEEN],
        slug,
        strips: [QueryStrip.FILTER, QueryStrip.SELECT, QueryStrip.SORT],
      })),
      ...TAGS.filter(({ slug }) => !groupSlugs.has(slug)).map(
        ({ name, note, slug }) => ({
          isDiscrete: false,
          isNumeric: false,
          name,
          note,
          operators: [],
          slug,
          strips: [QueryStrip.SELECT],
        }),
      ),
    ];
  }

  // 🌎 Public Methods

  /** Every attribute, group, tag, field, measure, metric, OEIS sequence and view. */
  public catalog(): GraphQLData<CatalogEntity> {
    return {
      attributes: this.attributes(),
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
          tag,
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
              TAGS.find((candidate) => candidate.slug === tag)?.oeis ??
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
      tags: TAGS.map(({ name, note, oeis, parents, rank, slug }) => ({
        name,
        note,
        oeis: [...oeis],
        parents: [...parents],
        rank,
        slug,
      })),
      views: this.viewsService.list(),
    };
  }
}
