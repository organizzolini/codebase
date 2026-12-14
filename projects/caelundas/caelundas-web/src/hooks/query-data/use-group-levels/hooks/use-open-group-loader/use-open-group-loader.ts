import { useEffect, useRef as useReference } from "react";

import { TOP_LEVEL } from "../../use-group-levels.constants";
import {
  countGroupLevels,
  findMissing,
} from "../../use-group-levels.utilities";

import { EVENTS_READ } from "./use-open-group-loader.constants";

import type { FailedRead } from "../use-group-level-failure/use-group-level-failure.types";
import type { OpenGroupLoaderInput } from "./use-open-group-loader.types";

// 🧩 Hook

/**
 * Reads what the levels lack: the top level, each open group's children, and each open leaf's events; each once per query.
 */
export function useOpenGroupLoader(
  input: Readonly<OpenGroupLoaderInput>,
): void {
  // 🪝 Hooks
  const asked = useReference({ claimed: new Set<string>(), key: "" });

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
      });
    }

    for (const id of missing.events.filter((id_) => claim(id_, "events"))) {
      settle(readEvents(id), {
        clear,
        fail,
        key,
        parents: [id],
        read: EVENTS_READ,
      });
    }
  }, [clear, fail, key, latest, openKey, readEvents, readLevels, store]);

  // 🎁 Result
}

// 🔏 Private Functions

/**
 * Ends the failure an answer covers, or notes a failed read under every parent it asked.
 */
function settle(
  read: Promise<unknown>,
  outcome: Readonly<{
    clear: OpenGroupLoaderInput["clear"];
    fail: OpenGroupLoaderInput["fail"];
    key: string;
    parents: readonly string[];
    read: FailedRead;
  }>,
): void {
  const { clear, fail, key, parents } = outcome;

  read.then(
    () => {
      clear(key, parents);
    },
    (error: unknown) => {
      fail(error, parents, outcome.read);
    },
  );
}
