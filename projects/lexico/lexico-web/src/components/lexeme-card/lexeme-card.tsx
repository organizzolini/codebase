import { Card, CardContent } from "@codebase/presentation";

import { LexemeEtymology } from "./components/lexeme-etymology/lexeme-etymology";
import { LexemeForms } from "./components/lexeme-forms/lexeme-forms";
import { LexemeHeader } from "./components/lexeme-header/lexeme-header";
import { LexemeMatchedForms } from "./components/lexeme-matched-forms/lexeme-matched-forms";
import { LexemePronunciations } from "./components/lexeme-pronunciations/lexeme-pronunciations";
import { LexemeTranslations } from "./components/lexeme-translations/lexeme-translations";
import { useLexemeWords } from "./hooks/use-lexeme-words/use-lexeme-words";
import { DEFAULT_PARTS } from "./lexeme-card.constants";

import type { LexemeResult, LoadLexemeForms } from "./lexeme-card.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties LexemeCard accepts.
 */
export interface LexemeCardProperties {
  className?: string;
  /** Loads the forms of a lexeme when its table is first opened. */
  loadForms: LoadLexemeForms;
  /** The parts to show; without it, all but the frequency. */
  parts?: ReadonlySet<string>;
  result: LexemeResult;
}

// 🧩 Component

/**
 * One dictionary entry: its parts, inflection, pronunciation, meaning, and origin, plus the inflected forms the search matched, if any.
 */
export function LexemeCard(
  properties: Readonly<LexemeCardProperties>,
): ReactNode {
  const { className, loadForms, parts = DEFAULT_PARTS, result } = properties;

  // 🪝 Hooks
  const { chooseHeading, describeFrequency } = useLexemeWords();

  // 🏗 Setup
  const frequency = parts.has("frequency") ? result.frequency : undefined;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="lexeme-card"
    >
      <Card
        className="relative"
        size="sm"
      >
        <LexemeHeader
          {...chooseHeading(result, parts)}
          className="pr-16"
          lemma={result.lemma}
          match={result.match}
          partOfSpeech={result.partOfSpeech}
        />
        <CardContent>
          <LexemeMatchedForms
            enclitic={result.enclitic}
            matches={result.matchedForms}
          />
          {frequency !== undefined && (
            <p className="text-sm text-muted-foreground">
              {describeFrequency(frequency)}
            </p>
          )}
          {parts.has("translations") && (
            <LexemeTranslations translations={result.translations} />
          )}
          {parts.has("inflected-forms") && (
            <LexemeForms
              lexemeId={result.id}
              loadForms={loadForms}
              partOfSpeech={result.partOfSpeech}
            />
          )}
          {parts.has("pronunciation") && (
            <LexemePronunciations pronunciations={result.pronunciations} />
          )}
          {parts.has("etymology") && (
            <LexemeEtymology etymology={result.etymology} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
