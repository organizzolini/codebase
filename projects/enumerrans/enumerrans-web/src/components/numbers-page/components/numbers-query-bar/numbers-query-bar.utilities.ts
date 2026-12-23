import { SELECT_PREFIXES } from "../../numbers-page.constants";

import type {
  NumbersCatalog,
  NumbersSelection,
  NumbersState,
} from "../../numbers-page.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🌎 Public Functions

/** The query after a strip's change; an untouched part stays itself. */
export function fromStripQuery(
  next: QueryState,
  drawn: QueryState,
  state: NumbersState,
): NumbersState {
  const { selecting, ...rest } = next;
  const grouping =
    rest.grouping === drawn.grouping
      ? state.grouping
      : rest.grouping && toGrouping(rest.grouping, state.grouping?.filters);
  // Typed without its grouping, yet still holding the key's place in the link.
  const others: Omit<QueryState, "grouping" | "selecting"> = rest;
  // `toChosen` reads an identical selection as one the reader left alone.
  const kept =
    selecting === drawn.selecting ? state.selecting : toSelection(selecting);

  return {
    ...others,
    ...(grouping && { grouping }),
    ...(kept && { selecting: kept }),
  };
}

/**
 * The strips' catalog: group filters led by their group, and the select tree.
 */
export function toStripCatalog(catalog: NumbersCatalog): QueryCatalog {
  const { fields, metrics = [], tags } = catalog;
  const selects = [
    toBranch("Fields", "fields", toPrefixed(fields, SELECT_PREFIXES.fields)),
    toBranch("Tags", "tags", toPrefixed(tags, SELECT_PREFIXES.tags)),
  ];

  if (metrics.length > 0) {
    selects.push({
      ...toBranch(
        "Metrics",
        "metrics",
        toPrefixed(metrics, SELECT_PREFIXES.metrics),
      ),
      note: "Worked out for each group.",
    });
  }

  return {
    ...catalog,
    describeSelect: (pick) => ({ name: pick.slice(pick.indexOf(":") + 1) }),
    groups: catalog.groups.map((group) => ({
      ...group,
      levelPrefix: `${group.slug}/`,
    })),
    selectRun: (pick) => pick.slice(0, pick.indexOf(":")),
    selects,
  };
}

/**
 * The query as the strips hold it: listed levels, and one prefixed selection.
 */
export function toStripQuery(state: NumbersState): QueryState {
  const { grouping, selecting } = state;
  // As above: the link's keys keep their places.
  const others: Omit<QueryState, "grouping" | "selecting"> = state;
  const rest: QueryState = {
    ...others,
    ...(grouping && { grouping: toLevels(grouping) }),
  };

  if (selecting === undefined) return rest;

  const picks: string[] = [];

  // Loops rather than mapping callbacks keep the call stacks shallow.
  for (const key of ["fields", "tags", "metrics"] as const) {
    for (const slug of selecting[key] ?? []) {
      picks.push(`${SELECT_PREFIXES[key]}${slug}`);
    }
  }

  return { ...rest, selecting: picks };
}

// 🔏 Private Functions

/** A list's branch, which only opens. */
function toBranch(
  name: string,
  slug: string,
  children: readonly QueryCatalogOption[],
): QueryCatalogOption {
  return { children, folder: true, name, slug };
}

/** A link's grouping again, its filters in the order they had, new ones last. */
function toGrouping(
  { levels }: NonNullable<QueryState["grouping"]>,
  previous: readonly string[] = [],
): NumbersState["grouping"] {
  // A level lists its filters, else its group, which no filter's name holds.
  const listed = new Set(levels.flat().filter((slug) => slug.includes("/")));
  const filters = new Set(previous.filter((filter) => listed.has(filter)));

  for (const filter of listed) filters.add(filter);

  return {
    ...(filters.size === 0 ? {} : { filters: [...filters] }),
    levels: levels.map(([first = ""]) => first.split("/")[0] ?? first),
  };
}

/** Each of a link's levels as the filters narrowing it, else its group. */
function toLevels({
  filters = [],
  levels,
}: NonNullable<NumbersState["grouping"]>): QueryState["grouping"] {
  const listed: string[][] = [];

  for (const level of levels) {
    const narrowing = filters.filter((filter) =>
      filter.startsWith(`${level}/`),
    );

    listed.push(narrowing.length === 0 ? [level] : narrowing);
  }

  return { levels: listed };
}

/** The options, their slugs prefixed by their list. */
function toPrefixed(
  options: readonly QueryCatalogOption[],
  prefix: string,
): QueryCatalogOption[] {
  const prefixed: QueryCatalogOption[] = [];

  for (const option of options) {
    prefixed.push({ ...option, slug: `${prefix}${option.slug}` });
  }

  return prefixed;
}

/** The three lists of a strip's picks; metrics only when any is picked. */
function toSelection(
  picks: readonly string[] | undefined,
): NumbersSelection | undefined {
  if (picks === undefined) return undefined;

  const lists: Record<keyof typeof SELECT_PREFIXES, string[]> = {
    fields: [],
    metrics: [],
    tags: [],
  };

  for (const pick of picks) {
    for (const key of ["fields", "tags", "metrics"] as const) {
      const prefix = SELECT_PREFIXES[key];

      if (pick.startsWith(prefix)) lists[key].push(pick.slice(prefix.length));
    }
  }

  const { fields, metrics, tags } = lists;

  return { fields, tags, ...(metrics.length === 0 ? {} : { metrics }) };
}
