import { LexemeCard } from "../../../lexeme-card/lexeme-card";
import { useFormLoader } from "../../hooks/use-form-loader/use-form-loader";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LemmaEntry component.
 */
export interface LemmaEntryProperties {
  className?: string;
  /** The selected parts. */
  columns: readonly string[];
  result: LexemeResult;
}

// 🧩 Component

/**
 * Renders a lemma as its card, with the selected parts.
 */
export function LemmaEntry(
  properties: Readonly<LemmaEntryProperties>,
): ReactNode {
  const { className, columns, result } = properties;

  // 🪝 Hooks
  const { loadForms } = useFormLoader();

  // 🏗 Setup
  const parts = new Set(columns);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="lemma-entry"
    >
      <LexemeCard
        loadForms={loadForms}
        parts={parts}
        result={result}
      />
    </div>
  );
}
