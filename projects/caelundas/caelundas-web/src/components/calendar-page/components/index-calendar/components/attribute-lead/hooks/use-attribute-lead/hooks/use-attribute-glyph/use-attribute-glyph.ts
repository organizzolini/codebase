import { NAME_SEPARATOR } from "../../../../../../../../../calendar-frame/events-api.constants";
import {
  FILE_BY_ATTRIBUTE_NAME,
  GLYPH_BY_ATTRIBUTE_NAME,
} from "../../../../attribute-lead-icons.constants";

import {
  FILE_BY_ATTRIBUTE_KEY,
  GLYPH_BY_ATTRIBUTE_KEY,
  ROOT_PREFIX,
} from "./use-attribute-glyph.constants";

import type { UseAttributeGlyphResult } from "./use-attribute-glyph.types";

// 🧩 Hook

/**
 * Gives the symbol of an attribute by its id, which tells same-named attributes apart, else by its label.
 */
export function useAttributeGlyph(
  label: string,
  id?: string,
): UseAttributeGlyphResult {
  // 🪝 Hooks

  // 🏗 Setup
  const key = id?.replace(ROOT_PREFIX, "") ?? "";
  const labelNames = label.split(NAME_SEPARATOR);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    file:
      FILE_BY_ATTRIBUTE_KEY[key] ??
      findByNames(FILE_BY_ATTRIBUTE_NAME, labelNames),
    glyph:
      GLYPH_BY_ATTRIBUTE_KEY[key] ??
      findByNames(GLYPH_BY_ATTRIBUTE_NAME, labelNames),
  };
}

// 🔏 Private Functions

/**
 * What a map holds for the last two names of a path, else of its last, or of the body for "Sun Focal".
 */
function findByNames(
  values: Readonly<Record<string, string>>,
  names: readonly string[],
): string | undefined {
  const name = names.at(-1) ?? "";

  return (
    values[names.slice(-2).join(NAME_SEPARATOR)] ??
    values[name] ??
    values[name.replace(/ Focal$/u, "")]
  );
}
