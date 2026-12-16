import { useCallback, useEffect, useState } from "react";

import { describeEmptiness } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.utilities";

import { NO_TOP_PAGE } from "./use-grouped-emptiness.constants";

import type { PageData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { EmptinessContext } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";
import type {
  GroupedEmptiness,
  HeldTopPage,
  UseGroupedEmptinessResult,
} from "./use-grouped-emptiness.types";

// 🧩 Hook

/**
 * The notice of why a grouped layout lists nothing, read as for any empty days once its top level has a total of none.
 */
export function useGroupedEmptiness(
  settle: EmptinessContext | null,
  isReloading: boolean,
): UseGroupedEmptinessResult {
  // 🪝 Hooks
  const [read, setRead] = useState<GroupedEmptiness | null>(null);
  const [held, setHeld] = useState<HeldTopPage>(NO_TOP_PAGE);

  // 🏗 Setup
  // A page is claimed by the load it answers: the one shown, or the one still running when it arrived, as the layout reads the link at once.
  if (held.answers === undefined && !isReloading) {
    setHeld({ answers: settle, page: held.page });
  }

  const isEmpty = held.answers === settle && held.page?.total === 0;

  // 💪 Handlers
  const onTopPageChange = useCallback((page: PageData): void => {
    setHeld({ answers: undefined, page });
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
    emptiness: isEmpty && read?.settle === settle ? read.emptiness : null,
    onTopPageChange,
    topPage: held.page,
  };
}
