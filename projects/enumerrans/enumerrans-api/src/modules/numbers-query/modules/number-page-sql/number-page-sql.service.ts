import { Injectable } from "@nestjs/common";

import { BUCKETS, childrenOf, TAGS } from "@codebase/enumerrans-core";

import { VALUE_SORT } from "../../../requests/requests.constants";
import { fieldOf } from "../../../requests/requests.utilities";
import { tagColumnOf } from "../filtering-sql/filtering-sql.utilities";

import {
  ABUNDANCY_BUCKETS_PER_WHOLE,
  KEY_BUCKET_WIDTH,
  LOW_KEY_LIMIT,
  TIE_BUCKET_WIDTH,
} from "./number-page-sql.constants";

import type { NumbersQueryRequest } from "../../../requests/requests.types";
import type { NumberPageInput, SortKey } from "./number-page-sql.types";

/**
 * Orders a page of numbers: counts the sort key's buckets and orders only those
 * the page falls in, since a far offset orders every number.
 */
@Injectable()
export class NumberPageSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** `sorting`, and the CTEs that page it, over `filtering`. */
  public compile(
    { limit, offset }: NumbersQueryRequest["page"],
    { direction, parameters, sort }: NumberPageInput,
  ): string[] {
    const bind = (value: number): string =>
      `$${String(parameters.push(value))}::text::bigint`;
    const from = bind(offset);
    const to = `${from} + ${bind(limit)}`;
    const chunk = `k."value" - k."value" % ${String(TIE_BUCKET_WIDTH)}`;
    const tie = `case when ${sort.tied} then ${chunk} else 0 end`;
    // A null key has its own flag, since a join cannot match nulls.
    const bucketed = `case when k."key" is null then 1 else 0 end as "absent", coalesce(${sort.bucket}, 0) as "major", ${tie} as "minor"`;
    const group = `"absent", "major", "minor"`;
    const same = ["absent", "major", "minor"].map(
      (column) => `b."${column}" = s."${column}"`,
    );

    // Subqueries of `pagination`, being steps of it rather than inputs.
    const positions = `select h.*, (sum(h."rows") over (order by h."absent", h."major" ${direction}, h."minor") - h."rows")::bigint as "before" from "histogram" as h`;
    const span = `select * from (${positions}) as p where "before" + "rows" > ${from} and "before" < ${to}`;

    return [
      `"sorting" as (select k.*, ${bucketed} from (select s.*, ${sort.key} as "key" from "filtering" as s) as k)`,
      `"histogram" as (select ${group}, count(*) as "rows" from "sorting" group by ${group})`,
      `"pagination" as (select * from (select s."value", b."before" + row_number() over (partition by s."absent", s."major", s."minor" order by s."key" ${direction}, s."value") as "position" from "sorting" as s join (${span}) as b on ${same.join(" and ")}) as r where "position" > ${from} and "position" <= ${to})`,
    ];
  }

  /** What `sorting` orders numbers by; a sortable branch ranks the child carried. */
  public sortKey(field: string): SortKey {
    // Many numbers share a low key, as primes share theirs, so each of those is
    // a bucket of its own, counted below zero.
    const low = `k."key" < ${String(LOW_KEY_LIMIT)}`;
    const ranged = `case when ${low} then k."key" - ${String(LOW_KEY_LIMIT)} else k."key" - k."key" % ${String(KEY_BUCKET_WIDTH)} end`;

    if (field === VALUE_SORT) {
      return { bucket: ranged, columns: [], key: `s."value"`, tied: low };
    }

    if (TAGS.some((tag) => tag.slug === field && tag.isSortable)) {
      const columns = childrenOf(field).map((slug) => tagColumnOf(slug));
      const cases = columns.map(
        (column, index) => `when s."${column}" then ${String(index)}`,
      );

      const key = `case ${cases.join(" ")} end`;

      return { bucket: `k."key"`, columns, key, tied: "true" };
    }

    const { column, isFractional } = fieldOf(field);
    const source = { columns: [column], key: `s."${column}"` };
    // A fraction steps too, but has many values, each of few numbers.
    if (isFractional === true) {
      const buckets = String(ABUNDANCY_BUCKETS_PER_WHOLE);

      return {
        ...source,
        bucket: `trunc(k."key" * ${buckets})`,
        tied: "false",
      };
    }
    const isStepped = BUCKETS.some(
      (bucket) => bucket.field === field && bucket.kind === "step",
    );

    return isStepped
      ? { ...source, bucket: `k."key"`, tied: "true" }
      : { ...source, bucket: ranged, tied: low };
  }
}
