import { TableCell } from "@codebase/presentation";

import { LexemeMatch } from "../../../lexeme-card/components/lexeme-header/components/lexeme-match/lexeme-match";
import { LexemeCard } from "../../../lexeme-card/lexeme-card";
import { describePartOfSpeech } from "../../../lexeme-card/lexeme-card.utilities";
import { LEXEME_PARTS } from "../../dictionary-page.constants";
import { loadForms } from "../../dictionary-page.utilities";

import { LemmaCell } from "./components/lemma-cell/lemma-cell";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LemmaEntry component.
 */
export interface LemmaEntryProperties {
  className?: string;
  /** The selected parts, which are a table's columns. */
  columns: readonly string[];
  layout: "list" | "table";
  result: LexemeResult;
}

// 🧩 Component

/**
 * Renders a lemma as a table row's cells, or as its card, with the selected parts.
 */
export function LemmaEntry(
  properties: Readonly<LemmaEntryProperties>,
): ReactNode {
  const { className, columns, layout, result } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // A card draws no translations section for a lemma that has none.
  const parts = new Set(
    LEXEME_PARTS.filter(
      (part) =>
        columns.includes(part) &&
        (part !== "translations" || result.translations.length > 0),
    ),
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <>
        <th
          className="p-2 text-left align-top"
          scope="row"
        >
          <span className="font-medium">{result.lemma}</span>
          <span className="block text-xs font-normal text-muted-foreground">
            {describePartOfSpeech(result.partOfSpeech)}
          </span>
          {result.match !== undefined && <LexemeMatch match={result.match} />}
        </th>
        {columns.map((column) => (
          <TableCell
            key={column}
            className="align-top whitespace-normal"
          >
            <LemmaCell
              column={column}
              result={result}
            />
          </TableCell>
        ))}
      </>
    );
  }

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
