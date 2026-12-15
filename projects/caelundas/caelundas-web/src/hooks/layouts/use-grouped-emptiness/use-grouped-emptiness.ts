import { useCallback, useEffect, useState } from "react";

import { describeEmptiness } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities";

import type { PageData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { EmptinessContext } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";
import type {
  GroupedEmptiness,
  UseGroupedEmptinessResult,
} from "./use-grouped-emptiness.types";

// 🧩 Hook

/**
 * The notice of why a grouped layout lists nothing, read as for any empty days once its top level has a total of none.
 */
export function useGroupedEmptiness(
  settle: EmptinessContext | null,
): UseGroupedEmptinessResult {
  // 🪝 Hooks
  const [read, setRead] = useState<GroupedEmptiness | null>(null);
  const [topPage, setTopPage] = useState<null | PageData>(null);
  const [isCurrent, setIsCurrent] = useState(false);
  const [lastSettle, setLastSettle] = useState(settle);

  // 🏗 Setup
  // A new load makes the held page stale until the layout reads its top level again; the strip keeps it, the notice does not.
  if (settle !== lastSettle) {
    setLastSettle(settle);
    setIsCurrent(false);
  }

  const isEmpty = isCurrent && topPage?.total === 0;

  // 💪 Handlers
  const onTopPageChange = useCallback((page: PageData): void => {
    setTopPage(page);
    setIsCurrent(true);
  }, []);

  // ♻️ Lifecycle
  useEffect(() => {
    const load = { stale: false };

    if (settle !== null && isEmpty) {
      // No events are listed, so the days show none, as for any empty load.
      void describeEmptiness({ ...settle, events: [] }).then((emptiness) => {
        if (!load.stale) {
          setRead({ emptiness, settle });
        }
      });
    }

    return () => {
      load.stale = true;
    };
  }, [isEmpty, settle]);

  // 🎁 Result
  return {
    emptiness:
      isEmpty && read !== null && read.settle === settle
        ? read.emptiness
        : null,
    onTopPageChange,
    topPage,
  };
}
