import { LexemeForms } from "../../../../../lexeme-card/components/lexeme-forms/lexeme-forms";
import { useLexemeHeader } from "../../../../../lexeme-card/components/lexeme-header/hooks/use-lexeme-header/use-lexeme-header";
import { LexemePronunciations } from "../../../../../lexeme-card/components/lexeme-sections/components/lexeme-pronunciations/lexeme-pronunciations";
import { LexemeTranslations } from "../../../../../lexeme-card/components/lexeme-sections/components/lexeme-translations/lexeme-translations";
import { useFormLoader } from "../../../../hooks/use-form-loader/use-form-loader";

import type { LexemeResult } from "../../../../../lexeme-card/lexeme-card.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the LemmaCell component.
 */
export interface LemmaCellProperties {
  className?: string;
  /** The selected part the cell shows. */
  column: string;
  result: LexemeResult;
}

// 🧩 Component

/**
 * Renders one part of a lemma for its table cell, saying it as the lexeme card does; a lacking part draws nothing.
 */
export function LemmaCell(
  properties: Readonly<LemmaCellProperties>,
): ReactNode {
  const { className, column, result } = properties;

  // 🪝 Hooks
  const { loadForms } = useFormLoader();
  const { describeInflection } = useLexemeHeader();

  // 🏗 Setup
  const texts = new Map([
    ["frequency", result.frequency?.toLocaleString("en-US")],
    [
      "inflection",
      describeInflection(result.partOfSpeech, result.inflection).join(", "),
    ],
    ["principal-parts", result.principalParts.join(", ")],
  ]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="lemma-cell"
    >
      {texts.get(column)}
      {column === "translations" && result.translations.length > 0 && (
        <div className="min-w-48">
          <LexemeTranslations
            translations={result.translations}
            isLabelHidden
          />
        </div>
      )}
      {column === "etymology" && (
        <p className="line-clamp-3 min-w-48">{result.etymology}</p>
      )}
      {column === "pronunciation" && (
        <LexemePronunciations
          pronunciations={result.pronunciations}
          isLabelHidden
        />
      )}
      {column === "inflected-forms" && (
        <LexemeForms
          lexemeId={result.id}
          loadForms={loadForms}
          partOfSpeech={result.partOfSpeech}
          isLabelHidden
        />
      )}
    </div>
  );
}
