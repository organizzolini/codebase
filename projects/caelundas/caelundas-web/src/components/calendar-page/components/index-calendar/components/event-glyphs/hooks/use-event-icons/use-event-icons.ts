import { useCallback } from "react";

import { useSymbolIcons } from "./hooks/use-symbol-icons/use-symbol-icons";
import {
  FILE_BY_EVENT_NAME,
  URL_BY_FILE,
  VARIATION_SELECTORS,
} from "./use-event-icons.constants";

import type { SymbolIcon } from "./hooks/use-symbol-icons/use-symbol-icons.types";
import type { GlyphPart, UseEventIconsResult } from "./use-event-icons.types";

// 🧩 Hook

/**
 * Splits an event's symbols into icons, one per symbol in order, and text for what has no icon.
 */
export function useEventIcons(): UseEventIconsResult {
  // 🪝 Hooks
  const { readSymbol } = useSymbolIcons();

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
    (
      parts: GlyphPart[],
      chars: readonly string[],
      { index, name }: Readonly<{ index: number; name: string }>,
    ): number => {
      const found = readSymbol(chars, index, {
        leading: parts.length === 0,
        name,
      });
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
    (
      chars: readonly string[],
      name: string,
      attributeFile?: string,
    ): SymbolIcon | undefined => {
      const symbols = chars.filter(
        (character) => !VARIATION_SELECTORS.has(character),
      );
      const file =
        attributeFile ??
        (symbols.length === 1 ? FILE_BY_EVENT_NAME[name] : undefined);
      const url = file === undefined ? undefined : URL_BY_FILE[file];

      return file === undefined || url === undefined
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
    (glyphs: string, name = "", file?: string): GlyphPart[] => {
      const chars = toCharacters(glyphs);
      const named = readNamedIcon(chars, name, file);

      if (named !== undefined) {
        return [{ ...named, id: "0", kind: "icon", symbol: glyphs }];
      }

      const parts: GlyphPart[] = [];

      for (let index = 0; index < chars.length;) {
        index += appendSymbol(parts, chars, { index, name });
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
