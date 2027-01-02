import {
  ALTERNATIVE_SCORED_OPERATORS,
  DEFAULT_PAGE_SIZE,
  RELEVANCE_SORT,
  SCORED_OPERATORS,
  VALUE_OPTIONAL_OPERATORS,
} from "../query-link/components/query-language/query-language.constants";

import type {
  QueryFilterNode,
  QueryFilterRule,
  QueryInputShape,
  QuerySortFacet,
  QueryState,
} from "../query-link/components/query-language/query-language.types";

// 🌎 Public Functions

/** Whether a finished rule scores its matches, so relevance can sort. */
export function hasScoredRule(value: QueryState): boolean {
  // Each "or" with a finished rule, and whether one of them compares text.
  const joined = new Map<string, boolean>();

  for (const rule of value.filtering?.rules ?? []) {
    const { either, negated, operator, values } = rule;
    const isUnfinished =
      !VALUE_OPTIONAL_OPERATORS.has(operator) && values.join("").trim() === "";

    // Excluded matches have no score.
    if (negated === true || isUnfinished) continue;
    if (SCORED_OPERATORS.has(operator)) return true;
    if (either === undefined) continue;

    // Text ranks its matches against those of its alternatives.
    const isText = ALTERNATIVE_SCORED_OPERATORS.has(operator);
    if (joined.has(either) && (isText || joined.get(either))) return true;
    joined.set(either, isText);
  }

  return false;
}

/** The sort facets, less relevance while nothing is scored. */
export function listSortFacets(
  facets: readonly QuerySortFacet[],
  isScored: boolean,
): QuerySortFacet[] {
  const listed: QuerySortFacet[] = [];

  for (const facet of facets) {
    if (isScored || facet.field !== RELEVANCE_SORT) listed.push(facet);
  }

  return listed;
}

/** The default page size where offered, else the first size offered. */
export function toDefaultPageSize(sizes?: readonly number[]): number {
  return sizes === undefined || sizes.includes(DEFAULT_PAGE_SIZE)
    ? DEFAULT_PAGE_SIZE
    : (sizes[0] ?? DEFAULT_PAGE_SIZE);
}

/**
 * The query as the API takes it: no layout or display, the page named, and
 * the slices copied as plain mutable lists.
 */
export function toQueryInput(
  state: QueryState,
  pageSizes?: readonly number[],
): QueryInputShape {
  const { filtering, grouping, selecting, sorting, viewing } = state;
  const facets = listSortFacets(sorting?.facets ?? [], hasScoredRule(state));
  const sent: { clause: QueryFilterNode; either: string | undefined }[] = [];

  // Its callees call nothing, so that a component's call stack has room for it.
  for (const rule of filtering?.rules ?? []) {
    const { either, operator } = rule;

    // Unfinished: nothing is sent.
    if (
      !VALUE_OPTIONAL_OPERATORS.has(operator) &&
      rule.values.join("").trim() === ""
    ) {
      continue;
    }

    sent.push({ clause: toClause(rule, toSentValues(rule)), either });
  }

  const clauses = joinAlternatives(sent);

  return {
    ...(clauses.length === 0 ? {} : { filtering: { root: { and: clauses } } }),
    ...(grouping === undefined
      ? {}
      : {
          grouping: { facets: [...grouping.facets] },
        }),
    pagination: state.pagination ?? {
      page: 1,
      size: toDefaultPageSize(pageSizes),
    },
    ...(selecting === undefined
      ? {}
      : {
          selecting: {
            attributes: [...selecting.attributes],
          },
        }),
    // Sorting emptied of relevance is left out.
    ...(sorting === undefined ||
    (facets.length === 0 && sorting.facets.length > 0)
      ? {}
      : { sorting: { facets } }),
    ...(viewing === undefined ? {} : { viewing }),
  };
}

// 🔏 Private Functions

/** A finished rule's values, less blank ones; a range keeps both places. */
export function toSentValues({ operator, values }: QueryFilterRule): string[] {
  const sent: string[] = [];

  for (const value of values) {
    if (operator === "BETWEEN" || value.trim() !== "") sent.push(value);
  }

  return sent;
}

/** The clauses, those sharing an `either` joined by `or` where the first stood. */
function joinAlternatives(
  sent: readonly Readonly<{
    clause: QueryFilterNode;
    either: string | undefined;
  }>[],
): QueryFilterNode[] {
  const groups = new Map<string | symbol, QueryFilterNode[]>();
  const joined: QueryFilterNode[] = [];

  for (const { clause, either = Symbol("required") } of sent) {
    groups.set(either, [...(groups.get(either) ?? []), clause]);
  }

  for (const group of groups.values()) {
    const [first] = group;

    // One alternative alone is required.
    if (group.length > 1) joined.push({ or: group });
    else if (first !== undefined) joined.push(first);
  }

  return joined;
}

/** A finished rule as the API's node, over the values it sends. */
function toClause(
  { field, negated, operator }: QueryFilterRule,
  values: string[],
): QueryFilterNode {
  const node = { condition: { field, operator, values } };

  return negated === true ? { not: node } : node;
}
