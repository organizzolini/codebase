import { Injectable } from "@nestjs/common";

import { ATTRIBUTES, BUCKETS } from "@codebase/enumerrans-core";

import { VALUE_SORT } from "../../../requests/requests.constants";
import { fieldOf } from "../../../requests/requests.utilities";
import { NumbersPagingService } from "../numbers-paging/numbers-paging.service";

import {
  bucketStorage,
  fieldStorage,
  valuesStorage,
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
   * An attribute's or a grouping step's storage. The `level` grouped by reads
   * the carried columns, which its headings share.
   */
  private storageOf(
    slug: string,
    level: string | undefined,
  ): QuerySqlStorage | undefined {
    const bucket = BUCKETS.find((candidate) => candidate.slug === slug);
    if (bucket !== undefined) return bucketStorage(bucket);
    if (slug === VALUE_SORT) return fieldStorage(VALUE_SORT);

    const attribute = ATTRIBUTES.find((candidate) => candidate.slug === slug);
    if (attribute === undefined) return undefined;

    return "values" in attribute
      ? valuesStorage(slug, attribute.values, slug === level)
      : fieldStorage(fieldOf(attribute.field).column);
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
