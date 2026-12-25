import {
  nameOf,
  toChosen,
  useOpenPaths,
  useResults,
  withRequiredFilters,
} from "@codebase/presentation";

import { REPEATS } from "../../meanders-page.constants";
import {
  readRepeats,
  toDisplay,
  toUnknownError,
  toViewAttribute,
} from "../../meanders-page.utilities";

import type {
  MeandersCatalog,
  MeandersDefaults,
} from "../../meanders-page.types";
import type { UseMeandersQueryResult } from "./use-meanders-query.types";
import type {
  QueryCatalogOption,
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * The link's query as the page shows it, and a change to it as the link keeps it.
 */
export function useMeandersQuery(
  catalog: MeandersCatalog,
  value: QueryState,
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void,
): UseMeandersQueryResult {
  // 🪝 Hooks
  // A link naming only a view takes its filter from the view.
  const linked = withRequiredFilters(value, toViewedCatalog(catalog, value));
  const shown = {
    ...linked,
    grouping: linked.grouping ?? catalog.defaults.grouping,
    selecting: linked.selecting ?? catalog.defaults.selecting,
    sorting: linked.sorting ?? catalog.defaults.sorting,
  };
  const { onTotal, results, total } = useResults("meanders", shown);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange,
    value,
  });

  // 🏗 Setup
  const repeats = readRepeats(shown.display);
  const headers = [
    { name: "Code", slug: "code" },
    { name: "Drawing", slug: "drawing" },
    ...shown.selecting.attributes.map((slug) => ({
      name: nameOf(catalog.attributes, slug),
      slug,
    })),
  ];

  // 💪 Handlers
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    changeQuery(toChosenQuery(next, value, catalog.defaults), options);
  };

  // Dragging the slider writes each step, so it leaves no history behind.
  const handleRepeats = (next: number): void => {
    handleChange(
      { ...shown, display: toDisplay(shown.display, next) },
      { replace: true, resetScroll: false },
    );
  };
  const slider = {
    name: "Repeats",
    node: {
      input: {
        ...REPEATS,
        kind: "slider" as const,
        onValueChange: handleRepeats,
        step: 1,
        value: repeats,
      },
      label: "Repeats",
      value: "repeats",
    },
    slug: "repeats",
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    catalog: { ...toViewedCatalog(catalog, shown), displays: [slider] },
    collapseAll,
    depth: shown.grouping.levels?.length ?? 0,
    expandAll,
    handleChange,
    headers,
    notice,
    onTotal,
    repeats,
    results,
    selected: shown.selecting.attributes,
    shown,
    total,
    unknownError: toUnknownError(catalog, value),
  };
}

// 🔏 Private Functions

/** A changed query less the defaults drawn with it; removing the last level stays removed. */
function toChosenQuery(
  next: QueryState,
  previous: QueryState,
  defaults: MeandersDefaults,
): QueryState {
  const { grouping, ...chosen } = toChosen(next, previous, defaults);

  if (JSON.stringify(grouping) === JSON.stringify(defaults.grouping)) {
    return chosen;
  }

  // Absent would bring the default back, unless another view asks for it.
  const isRemoved =
    grouping === undefined && next.viewing?.view === previous.viewing?.view;

  return {
    ...chosen,
    ...(isRemoved ? { grouping: { levels: [] } } : grouping && { grouping }),
  };
}

/**
 * The catalog with a view per value of the default grouping: its filter
 * replaced, everything else in the query kept.
 */
function toViewedCatalog(
  catalog: MeandersCatalog,
  value: QueryState,
): MeandersCatalog {
  const viewed = toViewAttribute(catalog);
  if (viewed === undefined) return { ...catalog, views: [] };

  const rules = value.filtering?.rules ?? [];
  const at = rules.findIndex(({ field }) => field === viewed.slug);
  const others = rules.filter(({ field }) => field !== viewed.slug);
  const place = at === -1 ? others.length : at;
  const views: QueryCatalogOption[] = (viewed.discrete?.options ?? []).map(
    (option) => ({
      ...option,
      query: {
        filtering: {
          rules: others.toSpliced(place, 0, {
            field: viewed.slug,
            operator: "IS",
            values: [option.slug],
          }),
        },
        ...(value.grouping && { grouping: value.grouping }),
        ...(value.sorting && { sorting: value.sorting }),
      },
    }),
  );

  return { ...catalog, views };
}
