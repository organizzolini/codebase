import { useEffect, useRef as useReference, useState } from "react";

import { SEARCH_DELAY } from "../../../../../../query-bar.constants";

import type {
  UseSearchTextParameters,
  UseSearchTextResult,
} from "./use-search-text.types";

// 🧩 Hook

/**
 * A search box's text, written once typing pauses and replaced only by changes made elsewhere.
 */
export function useSearchText(
  parameters: UseSearchTextParameters,
): UseSearchTextResult {
  const { current, write } = parameters;

  // 🪝 Hooks
  // `sent` holds writes the query has yet to show: their arrival is no news.
  const [state, setState] = useState({
    isPending: false,
    seen: current,
    sent: [] as readonly string[],
    text: current,
  });
  const latestWrite = useReference(write);

  // 🏗 Setup
  const { isPending, seen, sent, text } = state;

  if (current !== seen) {
    const echo = sent.indexOf(current);
    const awaited = sent.slice(echo + 1);
    // After the last echo, text that still differs was never written.
    const isUnwritten = awaited.length === 0 && text !== current;

    setState(
      echo === -1
        ? { isPending: false, seen: current, sent: [], text: current }
        : {
            isPending: isPending || isUnwritten,
            seen: current,
            sent: awaited,
            text,
          },
    );
  }

  // 💪 Handlers
  const onSubmit = (): void => {
    const written = latestWrite.current(text);

    setState((before) => ({
      ...before,
      isPending: false,
      sent:
        written === undefined || written === (before.sent.at(-1) ?? before.seen)
          ? before.sent
          : [...before.sent, written],
    }));
  };
  const onType = (next: string): void => {
    setState((before) => ({ ...before, isPending: true, text: next }));
  };
  const submit = useReference(onSubmit);

  // ♻️ Lifecycle
  // The timer reads the latest of both, so nothing newer is overwritten.
  useEffect(() => {
    latestWrite.current = write;
    submit.current = onSubmit;
  });

  useEffect(() => {
    const timer = isPending
      ? setTimeout(submit.current, SEARCH_DELAY)
      : undefined;

    return () => {
      clearTimeout(timer);
    };
  }, [isPending, submit, text]);

  // 🎁 Result
  return { onSubmit, onType, text };
}
