import { useEffect, useRef as useReference } from "react";

import { TOP_LEVEL } from "../../use-group-levels.constants";
import {
  countGroupLevels,
  findMissing,
} from "../../use-group-levels.utilities";

import type { OpenGroupLoaderInput } from "./use-open-group-loader.types";

// 🧩 Hook

/**
 * Reads what the levels lack: the top level, the children of each open group, and the events of each open group without children. A read is asked for once per query, whether it succeeds or fails.
 */
export function useOpenGroupLoader(
  input: Readonly<OpenGroupLoaderInput>,
): void {
  // 🪝 Hooks
  const asked = useReference({ claimed: new Set<string>(), key: "" });

  // 🏗 Setup
  const { fail, held, readers } = input;
  const { readEvents, readLevels } = readers;
  const { key, latest, openKey, store } = held;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (latest.current.query.disabled === true) {
      return;
    }

    // A query returned to starts with nothing asked, as its store does.
    if (asked.current.key !== key) {
      asked.current = { claimed: new Set<string>(), key };
    }

    const claim = (id: string, what: string): boolean => {
      const claimed = `${what}\n${id}`;
      const isNew = !asked.current.claimed.has(claimed);

      asked.current.claimed.add(claimed);

      return isNew;
    };
    const missing = findMissing(
      store,
      latest.current.open,
      countGroupLevels(latest.current.query.grouping),
    );
    const parents = missing.parents.filter((id) => claim(id, "level"));

    // The API reads the top level only when no parent is named, so it is its own request, sent beside the open groups'.
    if (!store.levels.has(TOP_LEVEL) && claim(TOP_LEVEL, "level")) {
      readLevels({
        depth: 1,
        page: latest.current.query.page ?? 1,
        parents: [],
      }).catch(fail);
    }

    if (parents.length > 0) {
      readLevels({ depth: 1, page: 1, parents }).catch(fail);
    }

    for (const id of missing.events.filter((id_) => claim(id_, "events"))) {
      readEvents(id).catch(fail);
    }
  }, [fail, key, latest, openKey, readEvents, readLevels, store]);

  // 🎁 Result
}
