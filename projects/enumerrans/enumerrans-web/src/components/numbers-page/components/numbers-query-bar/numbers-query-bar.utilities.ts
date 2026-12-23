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

/** The query after a strip's change; an untouched selection stays itself. */
export function fromStripQuery(
  next: QueryState,
  drawn: QueryState,
  state: NumbersState,
): NumbersState {
  const { selecting, ...rest } = next;
  // `toChosen` reads an identical selection as one the reader left alone.
  const kept =
    selecting === drawn.selecting ? state.selecting : toSelection(selecting);

  return { ...rest, ...(kept && { selecting: kept }) };
}

/** The select strip's tree over the catalog, its picks told apart by list. */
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
    selectRun: (pick) => pick.slice(0, pick.indexOf(":")),
    selects,
  };
}

/** The query as the strips hold it: one list, each pick prefixed by its own. */
export function toStripQuery(state: NumbersState): QueryState {
  const { selecting, ...rest } = state;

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
