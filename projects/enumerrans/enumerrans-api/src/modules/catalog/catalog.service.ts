import { Injectable } from "@nestjs/common";

import {
  BUCKETS,
  childrenOf,
  FIELDS,
  isBelow,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  QueryStrip,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";

import { ViewsService } from "../requests/modules/views/views.service";
import { fieldOf } from "../requests/requests.utilities";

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
   * One attribute per tag, bucket set and field, each offering only the strips
   * the statements answer.
   */
  private attributes(): GraphQLData<CatalogAttribute>[] {
    return [
      ...this.tagAttributes(),
      ...BUCKETS.map(({ name, note, slug }) => ({
        isDiscrete: true,
        isNumeric: false,
        name,
        note,
        operators: [ConditionOperator.IS],
        slug,
        strips: [QueryStrip.FILTER, QueryStrip.GROUP],
      })),
      ...FIELDS.map(({ name, note, slug }) => ({
        isDiscrete: false,
        isNumeric: true,
        name,
        note,
        operators: [ConditionOperator.BETWEEN],
        slug,
        strips: [QueryStrip.FILTER, QueryStrip.SELECT, QueryStrip.SORT],
      })),
    ];
  }

  /** The branches that group and the bucket sets, with the sequences they cite. */
  private groups(): GraphQLData<CatalogEntity>["groups"] {
    return [
      ...TAGS.filter(({ isGroupable }) => isGroupable).map(
        ({ oeis, slug }) => ({ oeis: [...oeis], slug }),
      ),
      ...BUCKETS.map(({ field, slug }) => ({
        oeis: [...fieldOf(field).oeis],
        slug,
      })),
    ];
  }

  /**
   * A filter picks filterable tags below a branch, or `other` of a filterable
   * branch, so a tag with no children takes no condition.
   */
  private tagAttributes(): GraphQLData<CatalogAttribute>[] {
    return TAGS.map((tag) => {
      const isBranch = childrenOf(tag.slug).length > 0;
      const canPick =
        isBranch &&
        (tag.isFilterable ||
          TAGS.some(
            ({ isFilterable, slug }) => isFilterable && isBelow(slug, tag.slug),
          ));

      return {
        isDiscrete: isBranch,
        isNumeric: false,
        name: tag.name,
        note: tag.note,
        operators: canPick ? [ConditionOperator.IS] : [],
        slug: tag.slug,
        strips: [
          ...(canPick ? [QueryStrip.FILTER] : []),
          ...(tag.isGroupable ? [QueryStrip.GROUP] : []),
          ...(tag.isSelectable ? [QueryStrip.SELECT] : []),
          ...(tag.isSortable ? [QueryStrip.SORT] : []),
        ],
      };
    });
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
      groups: this.groups(),
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFilters: GROUPING_MAXIMUM_FILTERS,
        groupingLevels: GROUPING_MAXIMUM_LEVELS,
        selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
        sortingLevels: SORTING_MAXIMUM_LEVELS,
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
      tags: TAGS.map(({ oeis, parents, ...tag }) => ({
        isDisabled: tag.isDisabled,
        isFilterable: tag.isFilterable,
        isGroupable: tag.isGroupable,
        isSelectable: tag.isSelectable,
        isSortable: tag.isSortable,
        name: tag.name,
        note: tag.note,
        oeis: [...oeis],
        parents: [...parents],
        slug: tag.slug,
      })),
      views: this.viewsService.list(),
    };
  }
}
