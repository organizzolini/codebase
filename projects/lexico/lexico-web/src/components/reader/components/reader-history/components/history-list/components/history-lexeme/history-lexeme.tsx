import { useCallback, useEffect, useState } from "react";

import { LexemeCard } from "../../../../../../../lexeme-card/lexeme-card";

import { HISTORY_LEXEME_STATUS } from "./history-lexeme.constants";
import { useHistoryLexeme } from "./hooks/use-history-lexeme/use-history-lexeme";

import type { LexemeFormRow } from "../../../../../../../lexeme-card/lexeme-card.types";
import type { LookupEntry } from "../../../../../../hooks/use-lookup-history/use-lookup-history.types";
import type { HistoryLexemeState } from "./history-lexeme.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties HistoryLexeme accepts.
 */
export interface HistoryLexemeProperties {
  className?: string;
  entry: LookupEntry;
}

// 🧩 Component

/**
 * The full dictionary card of the lexeme a history entry recorded, exactly as
 * the dictionary shows it, loaded when the entry first appears.
 */
export function HistoryLexeme(
  properties: Readonly<HistoryLexemeProperties>,
): ReactNode {
  const { className, entry } = properties;

  // 🪝 Hooks
  const { getHistoryLexeme } = useHistoryLexeme();
  const [state, setState] = useState<HistoryLexemeState>({ status: "loading" });

  // 🏗 Setup
  const lexeme = state.status === "ready" ? state.lexeme : null;

  // 💪 Handlers
  const loadForms = useCallback(
    async (): Promise<LexemeFormRow[]> =>
      await Promise.resolve(lexeme?.forms ?? []),
    [lexeme],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    const leaving = new AbortController();
    const { signal } = leaving;
    const lexemeId = entry.lexemeId ?? null;

    setState({ status: "loading" });
    getHistoryLexeme({ lexemeId, word: entry.word }, signal).then(
      (found) => {
        if (!signal.aborted) {
          setState(
            found === null
              ? { status: "missing" }
              : { lexeme: found, status: "ready" },
          );
        }
      },
      () => {
        if (!signal.aborted) {
          setState({ status: "failed" });
        }
      },
    );

    return (): void => {
      leaving.abort();
    };
  }, [entry.lexemeId, entry.word, getHistoryLexeme]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="history-lexeme"
    >
      {state.status === "ready" ? (
        <LexemeCard
          loadForms={loadForms}
          result={state.lexeme}
        />
      ) : (
        <p
          className="text-sm text-muted-foreground"
          role="status"
        >
          {HISTORY_LEXEME_STATUS[state.status]}
        </p>
      )}
    </div>
  );
}
