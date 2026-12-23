import { useEffect, useRef as useReference } from "react";

import { useReadState } from "./hooks/use-read-state/use-read-state";
import { toReadKeys, toReadResult } from "./query-read.utilities";

import type { QueryReadCache } from "../../query-results.types";
import type { QueryReading, ReadAsked } from "./query-read.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the QueryRead component.
 */
export interface QueryReadProperties<TAnswer> {
  /** What the answer depends on, by which it is read once. */
  asked: Readonly<ReadAsked>;
  cache?: QueryReadCache<TAnswer> | undefined;
  /** Draws what the read holds so far. */
  children: (reading: QueryReading<TAnswer>) => ReactNode;
  /** Told the total once read. */
  onTotal?: ((total: number) => void) | undefined;
  /** Asks for the answer; its identity says nothing. */
  read: () => Promise<TAnswer>;
}

// 🧩 Component

/**
 * Reads once per thing asked. A cache remembers answers; another page keeps the last until its own arrives.
 */
export function QueryRead<TAnswer extends { total: number }>(
  properties: Readonly<QueryReadProperties<TAnswer>>,
): ReactNode {
  const { asked, cache, children, onTotal, read } = properties;

  // 🪝 Hooks
  const { key, scope } = toReadKeys(asked);
  const { answer, attempt, failure, retry, setAnswer, setFailure } =
    useReadState<TAnswer>(key);
  // The latest read, taken once the key has changed.
  const latest = useReference(read);

  // 🏗 Setup
  const settled = cache?.get(key)?.data;
  const held = toReadResult(answer, failure, { key, scope, settled });
  const total = held.data?.total;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    latest.current = read;
  });
  useEffect(() => {
    let isWanted = true;

    const entry = cache?.get(key) ?? { promise: latest.current() };

    cache?.set(key, entry);
    entry.promise.then(
      (data) => {
        entry.data = data;

        if (isWanted) {
          setAnswer({ data, key, scope });
          setFailure(undefined);
        }
      },
      (error_: unknown) => {
        // A failed read is forgotten, so that it is asked again.
        cache?.delete(key);

        if (isWanted) {
          const error =
            error_ instanceof Error ? error_ : new Error(String(error_));
          setFailure({ error, key });
        }
      },
    );

    return () => {
      isWanted = false;
    };
  }, [attempt, cache, key, latest, scope, setAnswer, setFailure]);
  useEffect(() => {
    if (total !== undefined) onTotal?.(total);
  }, [onTotal, total]);

  // 🏁 Early Returns

  // 🎨 Markup
  return children({ ...held, retry });
}
