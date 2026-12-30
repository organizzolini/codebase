import { LexemeForms } from "../lexeme-forms/lexeme-forms";

import { LexemeEtymology } from "./components/lexeme-etymology/lexeme-etymology";
import { LexemePronunciations } from "./components/lexeme-pronunciations/lexeme-pronunciations";
import { LexemeTranslations } from "./components/lexeme-translations/lexeme-translations";
import { useLexemeSections } from "./hooks/use-lexeme-sections/use-lexeme-sections";

import type {
  LexemePart,
  LexemeResult,
  LoadLexemeForms,
} from "../../lexeme-card.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/**
 * The properties LexemeSections accepts.
 */
export interface LexemeSectionsProperties {
  className?: string;
  /** Loads the forms of a lexeme when its table is first opened. */
  loadForms: LoadLexemeForms;
  /** The selected parts; those that are no section are ignored. */
  parts: ReadonlySet<string>;
  result: LexemeResult;
}

// 🧩 Component

/**
 * The sections below a lexeme's heading: meaning, inflected forms, pronunciation, and origin, each only when selected and filled.
 */
export function LexemeSections(
  properties: Readonly<LexemeSectionsProperties>,
): ReactNode {
  const { className, loadForms, parts, result } = properties;

  // 🪝 Hooks
  const { listSections } = useLexemeSections();

  // 🏗 Setup
  const sections: Partial<Record<LexemePart, ReactElement>> = {
    etymology: (
      <LexemeEtymology
        key="etymology"
        etymology={result.etymology}
      />
    ),
    "inflected-forms": (
      <LexemeForms
        key="inflected-forms"
        lexemeId={result.id}
        loadForms={loadForms}
        partOfSpeech={result.partOfSpeech}
      />
    ),
    pronunciation: (
      <LexemePronunciations
        key="pronunciation"
        pronunciations={result.pronunciations}
      />
    ),
    translations: (
      <LexemeTranslations
        key="translations"
        translations={result.translations}
      />
    ),
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="lexeme-sections"
    >
      {listSections(result, parts).map((section) => sections[section])}
    </div>
  );
}
