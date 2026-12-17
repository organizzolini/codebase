import { useEffect, useRef as useReference } from "react";

import {
  countGroupLevels,
  findMissing,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-store.utilities";
import { toLevelReads } from "../../use-group-levels.utilities";

import { EVENTS_READ } from "./use-open-group-loader.constants";
import { queueRead, settle } from "./use-open-group-loader.utilities";

import type {
  Asked,
  OpenGroupLoaderInput,
} from "./use-open-group-loader.types";

// 🧩 Hook

/**
 * Reads what the levels lack: each open group's children and each open leaf's events, once per tree.
 */
export function useOpenGroupLoader(
  input: Readonly<OpenGroupLoaderInput>,
): void {
  // 🪝 Hooks
  const asked = useReference<Asked>({
    claimed: new Set<string>(),
    gate: { active: 0, waiting: [] },
    key: "",
  });

  // 🏗 Setup
  const { clear, fail, held, pruneOpenGroups, readers } = input;
  const { readEvents, readLevels } = readers;
  const { key, latest, openKey, store } = held;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    const { tree } = latest.current;

    if (tree === null) {
      return;
    }

    // A tree returned to starts with nothing asked, as its store does; the open ids its levels lack go once.
    if (asked.current.key !== key) {
      asked.current = {
        claimed: new Set<string>(),
        gate: { active: 0, waiting: [] },
        key,
      };
      pruneOpenGroups(toLevelReads(tree.store));
    }

    const { claimed, gate } = asked.current;

    const claim = (id: string, what: string): boolean => {
      const isNew = !claimed.has(`${what}\n${id}`);

      claimed.add(`${what}\n${id}`);

      return isNew;
    };
    const missing = findMissing(
      store,
      latest.current.open,
      countGroupLevels(tree.query.grouping),
    );
    const parents = missing.parents.filter((id) => claim(id, "level"));

    if (parents.length > 0) {
      settle(readLevels({ depth: 1, page: 1, parents }), {
        clear,
        fail,
        key,
        parents,
        read: { depth: 1, kind: "levels", page: 1 },
        release: () => {
          for (const id of parents) {
            claimed.delete(`level\n${id}`);
          }
        },
      });
    }

    for (const id of missing.events.filter((id_) => claim(id_, "events"))) {
      settle(
        queueRead(gate, async () => readEvents(id)),
        {
          clear,
          fail,
          key,
          parents: [id],
          read: EVENTS_READ,
          release: () => {
            claimed.delete(`events\n${id}`);
          },
        },
      );
    }
  }, [
    clear,
    fail,
    key,
    latest,
    openKey,
    pruneOpenGroups,
    readEvents,
    readLevels,
    store,
  ]);

  // 🎁 Result
}
