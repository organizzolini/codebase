import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type {
  UseLemmaCellsOptions,
  UseLemmaCellsResult,
} from "./use-lemma-cells.types";

// 🧩 Hook

/**
 * Says what a lemma's table row holds beside its heading, by the table's headers, so the two always line up.
 */
export function useLemmaCells(
  properties: Readonly<UseLemmaCellsOptions>,
): UseLemmaCellsResult {
  const { columns, headers } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const slugs = headers.slice(1).map(({ slug }) => slug);
  const hasTranslationsCell = slugs.includes("translations");
  const hasLine = columns.includes("translations") && !hasTranslationsCell;

  // 💪 Handlers
  const toCells: UseLemmaCellsResult["toCells"] = (result, isOpen) =>
    slugs.map((slug) => ({
      slug,
      text:
        slug === "translations"
          ? joinTranslations(result, isOpen)
          : result.frequency?.toLocaleString("en-US"),
    }));
  const toLine: UseLemmaCellsResult["toLine"] = (result, isOpen) =>
    hasLine ? joinTranslations(result, isOpen) : undefined;

  // ♻️ Lifecycle

  // 🎁 Result
  return { hasTranslationsCell, toCells, toLine };
}

// 🔏 Private Functions

/** The translations on one line; an open row's section says them instead. */
function joinTranslations(
  { translations }: LexemeResult,
  isOpen: boolean,
): string {
  return isOpen ? "" : translations.join("; ");
}
