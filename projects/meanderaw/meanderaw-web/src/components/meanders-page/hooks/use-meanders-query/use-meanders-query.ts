import {
  useOpenPaths,
  useQueryCatalog,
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
  const { findOption, nameOf } = useQueryCatalog();
  const { readRepeats, toDisplay } = useRepeats();
  const { findUnknownSlug, toChosen, withRequiredFilters } = useQuerySlices();
  const { toResultsShape, toUnknownError } = useResultsShape();
  const { toViews } = useMeandersViews();
  const linkCatalog = { ...catalog, views: toViews(catalog, value) };
  // A link naming only a view takes its filter from the view.
  const linked = withRequiredFilters(value, linkCatalog, findOption);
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
  const { depth, headers } = toResultsShape(catalog, shown, nameOf);

  // 💪 Handlers
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    changeQuery(
      toChosenQuery(
        toChosen(next, value, catalog.defaults),
        catalog.defaults.grouping,
        next.viewing?.view === value.viewing?.view,
      ),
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
    unknownError: toUnknownError(linkCatalog, value, findUnknownSlug),
  };
}

// 🔏 Private Functions

/** A changed query, its default grouping left out; removing the last level stays removed. */
function toChosenQuery(
  { grouping, ...chosen }: QueryState,
  standard: MeandersDefaults["grouping"],
  isSameView: boolean,
): QueryState {
  if (JSON.stringify(grouping) === JSON.stringify(standard)) return chosen;

  // Absent would bring the default back, unless another view asks for it.
  const isRemoved = grouping === undefined && isSameView;

  return {
    ...chosen,
    ...(isRemoved ? { grouping: { levels: [] } } : grouping && { grouping }),
  };
}
