import {
  useOpenPaths,
  useQuerySlices,
  useResults,
} from "@codebase/presentation";

import { REPEATS } from "../../meanders-page.constants";
import { useMeandersViews } from "../use-meanders-views/use-meanders-views";
import { useRepeats } from "../use-repeats/use-repeats";
import { useResultsShape } from "../use-results-shape/use-results-shape";

import type {
  MeandersCatalog,
  MeandersDefaults,
} from "../../meanders-page.types";
import type { UseMeandersQueryResult } from "./use-meanders-query.types";
import type {
  QueryNavigationOptions,
  QueryState,
  UseQuerySlicesResult,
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
  const { readRepeats, toDisplay } = useRepeats();
  const { toChosen, withRequiredFilters } = useQuerySlices();
  const { toResultsShape, toUnknownError } = useResultsShape();
  const { toViews } = useMeandersViews();
  // A link naming only a view takes its filter from the view.
  const linked = withRequiredFilters(value, {
    ...catalog,
    views: toViews(catalog, value),
  });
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
  const { depth, headers } = toResultsShape(catalog, shown);

  // 💪 Handlers
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    changeQuery(
      makeToChosenQuery(toChosen)(next, value, catalog.defaults),
      options,
    );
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
    catalog: {
      ...catalog,
      displays: [slider],
      views: toViews(catalog, shown),
    },
    collapseAll,
    depth,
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
function makeToChosenQuery(
  toChosen: UseQuerySlicesResult["toChosen"],
): (
  next: QueryState,
  previous: QueryState,
  defaults: MeandersDefaults,
) => QueryState {
  return (
    next: QueryState,
    previous: QueryState,
    defaults: MeandersDefaults,
  ): QueryState => {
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
  };
}
