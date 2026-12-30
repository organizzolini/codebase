import { useLexemeHeader } from "../../../lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header";
import { useLexemeWords } from "../../../lexeme-card/hooks/use-lexeme-words/use-lexeme-words";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LemmaHeading component.
 */
export interface LemmaHeadingProperties {
  className?: string;
  /** The selected parts, which decide what the heading says. */
  columns: readonly string[];
  result: LexemeResult;
  /** The line below the heading, where translations have no column. */
  translations?: string | undefined;
}

// 🧩 Component

/**
 * Renders what a lemma's row header holds, in the words of its card's heading.
 */
export function LemmaHeading(
  properties: Readonly<LemmaHeadingProperties>,
): ReactNode {
  const { className, columns, result, translations } = properties;

  // 🪝 Hooks
  const { describeInflection } = useLexemeHeader();
  const { chooseHeading, describePartOfSpeech } = useLexemeWords();

  // 🏗 Setup
  const { lemma, partOfSpeech } = result;
  const { inflection, principalParts } = chooseHeading(
    result,
    new Set(columns),
  );
  const title = principalParts.length === 0 ? lemma : principalParts.join(", ");
  const details = [
    describePartOfSpeech(partOfSpeech),
    ...describeInflection(partOfSpeech, inflection),
  ];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="lemma-heading"
    >
      <span className="font-medium">{title}</span>{" "}
      <span className="text-muted-foreground">{details.join(", ")}</span>
      {translations ? (
        <div className="truncate text-muted-foreground">{translations}</div>
      ) : null}
    </div>
  );
}
