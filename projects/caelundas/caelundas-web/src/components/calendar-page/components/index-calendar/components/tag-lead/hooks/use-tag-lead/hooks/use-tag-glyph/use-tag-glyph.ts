import {
  NAME_SEPARATOR,
  PATH_SEPARATOR,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { GLYPH_BY_TAG_NAME } from "../../../../tag-lead-icons.constants";

import { ROOT_PREFIX } from "./use-tag-glyph.constants";

import type { UseTagGlyphResult } from "./use-tag-glyph.types";

// 🧩 Hook

/**
 * Gives the symbol of a tag by its id, which tells same-named tags apart, else by its label.
 */
export function useTagGlyph(label: string, id?: string): UseTagGlyphResult {
  // 🪝 Hooks

  // 🏗 Setup
  const byId =
    id === undefined
      ? undefined
      : findGlyph(
          id
            .replace(ROOT_PREFIX, "")
            .split(PATH_SEPARATOR)
            .map((part) => toName(part)),
        );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { glyph: byId ?? findGlyph(label.split(NAME_SEPARATOR)) };
}

// 🔏 Private Functions

/**
 * The symbol of the last two names of a path, else of its last, or of the body for "Sun Focal".
 */
function findGlyph(names: readonly string[]): string | undefined {
  const name = names.at(-1) ?? "";

  return (
    GLYPH_BY_TAG_NAME[names.slice(-2).join(NAME_SEPARATOR)] ??
    GLYPH_BY_TAG_NAME[name] ??
    GLYPH_BY_TAG_NAME[name.replace(/ Focal$/u, "")]
  );
}

/**
 * The name one part of an id stands for, such as First Quarter for "first-quarter".
 */
function toName(part: string): string {
  return part
    .split("-")
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}
