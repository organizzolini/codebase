import { useCallback } from "react";

import { useSymbolFiles } from "./hooks/use-symbol-files/use-symbol-files";
import {
  FILE_BY_EVENT_NAME,
  URL_BY_FILE,
  VARIATION_SELECTORS,
} from "./use-calendar-icons.constants";

import type { SymbolIcon } from "./hooks/use-symbol-files/use-symbol-files.types";
import type {
  GlyphPart,
  UseCalendarIconsResult,
} from "./use-calendar-icons.types";

// 🧩 Hook

/**
 * Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
 */
export function useCalendarIcons(): UseCalendarIconsResult {
  // 🪝 Hooks
  const { readSymbol } = useSymbolFiles();

  // 🏗 Setup
  const appendText = useCallback((parts: GlyphPart[], text: string): void => {
    const last = parts.at(-1);

    if (last?.kind === "text") {
      last.text += text;
    } else if (!VARIATION_SELECTORS.has(text)) {
      parts.push({ id: String(parts.length), kind: "text", text });
    }
  }, []);

  const appendSymbol = useCallback(
    (parts: GlyphPart[], chars: readonly string[], index: number): number => {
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
    },
    [appendText, readSymbol],
  );

  const readNamedIcon = useCallback(
    (chars: readonly string[], name: string): SymbolIcon | undefined => {
      const file = FILE_BY_EVENT_NAME[name];
      const url = file === undefined ? undefined : URL_BY_FILE[file];
      const symbols = chars.filter(
        (character) => !VARIATION_SELECTORS.has(character),
      );

      return file === undefined || url === undefined || symbols.length !== 1
        ? undefined
        : { file, url };
    },
    [],
  );

  const toCharacters = useCallback((text: string): string[] => {
    const chars: string[] = [];

    for (const character of text) {
      chars.push(character);
    }

    return chars;
  }, []);

  const toGlyphParts = useCallback(
    (glyphs: string, name = ""): GlyphPart[] => {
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
    },
    [appendSymbol, readNamedIcon, toCharacters],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toGlyphParts };
}
