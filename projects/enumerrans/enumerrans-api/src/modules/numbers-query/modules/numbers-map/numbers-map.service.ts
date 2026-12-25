import { Injectable } from "@nestjs/common";

import { BUCKETS, childrenOf, FIELDS } from "@codebase/enumerrans-core";

import { VALUE_SORT } from "../../../requests/requests.constants";
import { NumbersPagingService } from "../numbers-paging/numbers-paging.service";

import {
  branchStorage,
  bucketStorage,
  carriedTagsOf,
  fieldStorage,
} from "./numbers-map.utilities";

import type { NumbersRelation } from "../../numbers-query.types";
import type { QuerySqlMap, QuerySqlStorage } from "@codebase/persistence";

/**
 * Says where the numbers and each of their attributes are stored, for the
 * shared query builder.
 */
@Injectable()
export class NumbersMapService {
  // 🏗 Dependency Injection

  constructor(private readonly numbersPagingService: NumbersPagingService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * An attribute's storage. The `level` grouped by reads the fewest columns:
   * each costs a few milliseconds.
   */
  private storageOf(
    slug: string,
    level: string | undefined,
  ): QuerySqlStorage | undefined {
    const bucket = BUCKETS.find((candidate) => candidate.slug === slug);
    if (bucket !== undefined) return bucketStorage(bucket);
    if (slug === VALUE_SORT) return fieldStorage(VALUE_SORT);

    const column = FIELDS.find((field) => field.slug === slug)?.column;
    if (column !== undefined) return fieldStorage(column);
    if (childrenOf(slug).length === 0) return undefined;

    return branchStorage(
      slug,
      slug === level ? carriedTagsOf : (tag): string[] => [tag],
    );
  }

  // 🌎 Public Methods

  /** The map over `relation`, aliased `n`, for a query grouping by `level`. */
  public mapOf(relation: NumbersRelation, level?: string): QuerySqlMap {
    return {
      items: { from: `${relation} as n`, id: `n."value"` },
      paging: (request) => this.numbersPagingService.page(request),
      read: (slug) => this.storageOf(slug, level),
      ties: [`n."value"`],
    };
  }
}
