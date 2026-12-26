import { Injectable } from "@nestjs/common";

import { BUCKETS } from "@codebase/enumerrans-core";

import { SCALES, VALUE_SORT } from "../../../requests/requests.constants";
import { RequestsService } from "../../../requests/requests.service";

import {
  ABUNDANCY_BUCKETS_PER_WHOLE,
  KEY_BUCKET_WIDTH,
  LOW_KEY_LIMIT,
  TIE_BUCKET_WIDTH,
} from "./numbers-paging.constants";

import type {
  QuerySqlPaging,
  QuerySqlPagingRequest,
} from "@codebase/persistence";

/**
 * Pages numbers: counts the sort key's buckets and orders only those the page
 * falls in, since a far offset orders every number.
 */
@Injectable()
export class NumbersPagingService {
  // 🏗 Dependency Injection

  constructor(private readonly requestsService: RequestsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * A field's bucket over the key `k`, and when a bucket is one key of many
   * numbers, so split by number.
   */
  private bucketingOf(field: string): { bucket: string; tied: string } {
    // Many numbers share a low key, as primes share theirs, so each of those is
    // a bucket of its own, counted below zero.
    const low = `k."key" < ${String(LOW_KEY_LIMIT)}`;
    const ranged = `case when ${low} then k."key" - ${String(LOW_KEY_LIMIT)} else k."key" - k."key" % ${String(KEY_BUCKET_WIDTH)} end`;

    if (field === VALUE_SORT) return { bucket: ranged, tied: low };
    // A scale's key is a value's place.
    if (SCALES.has(field)) {
      return { bucket: `k."key"`, tied: "true" };
    }
    // A fraction steps too, but has many values, each of few numbers.
    if (this.requestsService.fieldOf(field).isFractional === true) {
      const buckets = String(ABUNDANCY_BUCKETS_PER_WHOLE);

      return { bucket: `trunc(k."key" * ${buckets})`, tied: "false" };
    }
    const isStepped = BUCKETS.some(
      (bucket) => bucket.field === field && bucket.kind === "step",
    );

    return isStepped
      ? { bucket: `k."key"`, tied: "true" }
      : { bucket: ranged, tied: low };
  }

  // 🌎 Public Methods

  /**
   * The CTEs that page `source` by its first key, ties by the number.
   * @throws Error when there is no key.
   */
  public page({
    binder,
    keys: [sort],
    limit,
    offset,
    source,
  }: QuerySqlPagingRequest): QuerySqlPaging {
    if (sort === undefined) throw new Error("Numbers page by a key.");
    const { direction, field = VALUE_SORT, name } = sort;
    const { bucket, tied } = this.bucketingOf(field);
    const from = binder.bind(offset, "bigint");
    const to = `${from} + ${binder.bind(limit, "bigint")}`;
    const chunk = `k."id" - k."id" % ${String(TIE_BUCKET_WIDTH)}`;
    const tie = `case when ${tied} then ${chunk} else 0 end`;
    // A null key has its own flag, since a join cannot match nulls.
    const bucketed = `case when k."key" is null then 1 else 0 end as "absent", coalesce(${bucket}, 0) as "major", ${tie} as "minor"`;
    const group = `"absent", "major", "minor"`;
    const same = ["absent", "major", "minor"].map(
      (column) => `b."${column}" = s."${column}"`,
    );

    // Subqueries of `pagination`, being steps of it rather than inputs.
    const positions = `select h.*, (sum(h."rows") over (order by h."absent", h."major" ${direction}, h."minor") - h."rows")::bigint as "before" from "histogram" as h`;
    const span = `select * from (${positions}) as p where "before" + "rows" > ${from} and "before" < ${to}`;

    return {
      clauses: [
        `"bucketed" as (select k.*, ${bucketed} from (select s."id", s.${name} as "key" from ${source} as s) as k)`,
        `"histogram" as (select ${group}, count(*) as "rows" from "bucketed" group by ${group})`,
        `"pagination" as (select * from (select s."id", b."before" + row_number() over (partition by s."absent", s."major", s."minor" order by s."key" ${direction}, s."id") as "position" from "bucketed" as s join (${span}) as b on ${same.join(" and ")}) as r where "position" > ${from} and "position" <= ${to})`,
      ],
      total: `select coalesce(sum("rows"), 0) from "histogram"`,
    };
  }
}
