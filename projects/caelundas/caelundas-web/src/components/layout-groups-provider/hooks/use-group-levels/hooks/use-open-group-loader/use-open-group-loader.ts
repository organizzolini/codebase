import { useEffect, useRef as useReference } from "react";

import { toLevelReads } from "../../use-group-levels.utilities";
import {
  countGroupLevels,
  findMissing,
} from "../use-group-level-store/calendar-group-store.utilities";

import { EVENTS_READ } from "./use-open-group-loader.constants";
import { settle } from "./use-open-group-loader.utilities";

import type {
  Asked,
  OpenGroupLoaderInput,
  UseOpenGroupLoaderResult,
} from "./use-open-group-loader.types";

// 🧩 Hook

/**
 * Reads what the levels lack: each open group's children and each open leaf's events in one batched request, once per tree.
 */
export function useOpenGroupLoader(
  input: Readonly<OpenGroupLoaderInput>,
): UseOpenGroupLoaderResult {
  // 🪝 Hooks
  const asked = useReference<Asked>({
    claimed: new Set<string>(),
    key: "",
  });

  // 🏗 Setup
  const { clear, fail, held, pruneOpenGroups, readers } = input;
  const { readOpen } = readers;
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
        key,
      };
      pruneOpenGroups(toLevelReads(tree.store));
    }

    const { claimed } = asked.current;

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
    const events = missing.events.filter((id) => claim(id, "events"));

    if (parents.length === 0 && events.length === 0) {
      return;
    }

    const allIds = [...parents, ...events];
    const read =
      parents.length > 0
        ? ({ depth: 1, kind: "levels", page: 1 } as const)
        : EVENTS_READ;

    settle(readOpen({ events, parents }), {
      clear,
      fail,
      key,
      parents: allIds,
      read,
      release: () => {
        for (const id of parents) {
          claimed.delete(`level\n${id}`);
        }

        for (const id of events) {
          claimed.delete(`events\n${id}`);
        }
      },
    });
  }, [clear, fail, key, latest, openKey, pruneOpenGroups, readOpen, store]);

  // 🎁 Result
  return {};
}
