import { useEffect, useRef as useReference } from "react";

import { TOP_LEVEL } from "../../use-group-levels.constants";
import {
  countGroupLevels,
  findMissing,
} from "../../use-group-levels.utilities";

import { EVENTS_READ } from "./use-open-group-loader.constants";
import { queueRead, settle } from "./use-open-group-loader.utilities";

import type {
  Asked,
  OpenGroupLoaderInput,
  UseOpenGroupLoaderResult,
} from "./use-open-group-loader.types";

// 🧩 Hook

/**
 * Reads what the levels lack: the top level, each open group's children, and each open leaf's events; each once per query.
 */
export function useOpenGroupLoader(
  input: Readonly<OpenGroupLoaderInput>,
): UseOpenGroupLoaderResult {
  // 🪝 Hooks
  const asked = useReference<Asked>({
    claimed: new Set<string>(),
    gate: { active: 0, waiting: [] },
    key: "",
  });

  // 🏗 Setup
  const { clear, fail, held, readers } = input;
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
      asked.current = {
        claimed: new Set<string>(),
        gate: { active: 0, waiting: [] },
        key,
      };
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
      countGroupLevels(latest.current.query.grouping),
    );
    const parents = missing.parents.filter((id) => claim(id, "level"));

    const topPage = latest.current.query.page ?? 1;

    // The API reads the top level only when no parent is named, so it is its own request, sent beside the open groups'.
    if (!store.levels.has(TOP_LEVEL) && claim(TOP_LEVEL, "level")) {
      settle(
        readLevels({
          depth: 1,
          page: topPage,
          parents: [],
        }),
        {
          clear,
          fail,
          key,
          parents: [TOP_LEVEL],
          read: { depth: 1, kind: "levels", page: topPage },
          release: () => {
            claimed.delete(`level\n${TOP_LEVEL}`);
          },
        },
      );
    }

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
  }, [clear, fail, key, latest, openKey, readEvents, readLevels, store]);

  // 🎁 Result
  return {};
}
