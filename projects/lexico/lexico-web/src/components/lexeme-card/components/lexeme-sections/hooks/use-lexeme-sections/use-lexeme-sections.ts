import { TABLE_KINDS } from "../../../lexeme-forms/lexeme-forms.constants";

import type { LexemePart, LexemeResult } from "../../../../lexeme-card.types";
import type { UseLexemeSectionsResult } from "./use-lexeme-sections.types";

// 🧩 Hook

/**
 * Says which sections sit below a lexeme card's heading, so whatever draws them and whatever opens onto them agree.
 */
export function useLexemeSections(): UseLexemeSectionsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { listSections };
}

// 🔏 Private Functions

/**
 * The selected sections the lexeme has something to show in, in the card's order.
 */
function listSections(
  result: LexemeResult,
  parts: ReadonlySet<string>,
): LexemePart[] {
  const sections: [LexemePart, boolean][] = [
    ["translations", result.translations.length > 0],
    ["inflected-forms", TABLE_KINDS[result.partOfSpeech] !== undefined],
    ["pronunciation", result.pronunciations.length > 0],
    ["etymology", Boolean(result.etymology)],
  ];

  return sections
    .filter(([part, isFilled]) => isFilled && parts.has(part))
    .map(([part]) => part);
}
