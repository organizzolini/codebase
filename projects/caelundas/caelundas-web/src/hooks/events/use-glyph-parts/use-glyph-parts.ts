import { useMemo } from "react";

import { VARIATION_SELECTORS } from "../../../components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.constants";

import { useGlyphSymbols } from "./hooks/use-glyph-symbols/use-glyph-symbols";

import type { GlyphPart } from "../../../components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.types";
import type { UseGlyphPartsResult } from "./use-glyph-parts.types";

// 🧩 Hook

/**
 * Splits an event's symbols into icons and text.
 */
export function useGlyphParts(): UseGlyphPartsResult {
  // 🪝 Hooks
  const { readNamedIcon, readSymbol, toCharacters } = useGlyphSymbols();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Appends plain text, merging into a preceding text part. */
    const appendText = (parts: GlyphPart[], text: string): void => {
      const last = parts.at(-1);

      if (last?.kind === "text") {
        last.text += text;
      } else if (!VARIATION_SELECTORS.has(text)) {
        parts.push({ id: String(parts.length), kind: "text", text });
      }
    };
    /** Appends a symbol part for the icons found. */
    const appendSymbol = (
      parts: GlyphPart[],
      chars: readonly string[],
      index: number,
    ): number => {
      const found = readSymbol(chars, index, parts.length === 0);
      const length = found?.length ?? 1;
      const symbol = chars.slice(index, index + length).join("");

      if (found === undefined) {
        appendText(parts, symbol);
      }

      for (const icon of found?.icons ?? []) {
        parts.push({ ...icon, id: String(parts.length), kind: "icon", symbol });
      }

      return length;
    };
    const toGlyphParts = (glyphs: string, name = ""): GlyphPart[] => {
      const chars = toCharacters(glyphs);
      const named = readNamedIcon(chars, name);

      if (named !== undefined) {
        return [{ ...named, id: "0", kind: "icon", symbol: glyphs }];
      }

      const parts: GlyphPart[] = [];

      for (let index = 0; index < chars.length;) {
        index += appendSymbol(parts, chars, index);
      }

      return parts;
    };

    return { toGlyphParts };
  }, [toCharacters, readNamedIcon, readSymbol]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
