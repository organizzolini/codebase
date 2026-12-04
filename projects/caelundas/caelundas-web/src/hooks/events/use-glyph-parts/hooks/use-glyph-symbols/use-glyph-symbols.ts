import { useMemo } from "react";

import {
  FILE_BY_DECAN,
  FILE_BY_EVENT_NAME,
  FILE_BY_LEADING_SYMBOL,
  FILE_BY_SYMBOL,
  FILES_BY_COMPOSITE_SYMBOL,
  KEYCAP,
  URL_BY_FILE,
  VARIATION_SELECTORS,
} from "../../../../../components/calendar-events/event-glyphs/components/calendar-icons/calendar-icons.constants";

import type { UseGlyphSymbolsResult } from "./use-glyph-symbols.types";

// 🧩 Hook

/**
 * Reads the icons a symbol is drawn with.
 */
export function useGlyphSymbols(): UseGlyphSymbolsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Finds the symbol files a character run may name. */
    const findSymbolFiles = (
      chars: readonly string[],
      index: number,
      leading: boolean,
    ): { files: readonly (string | undefined)[]; length: number } => {
      const character = chars.slice(index, index + 1).join("");
      const decan = FILE_BY_DECAN[character];
      const skip = chars[index + 1] === "\uFE0F" ? 2 : 1;

      if (decan !== undefined && chars[index + skip] === KEYCAP) {
        return { files: [decan], length: skip + 1 };
      }

      const leadingFile = leading
        ? FILE_BY_LEADING_SYMBOL[character]
        : undefined;

      return {
        files: FILES_BY_COMPOSITE_SYMBOL[character] ?? [
          leadingFile ?? FILE_BY_SYMBOL[character],
        ],
        length: 1,
      };
    };
    const readNamedIcon = (
      chars: readonly string[],
      name: string,
    ): undefined | { file: string; url: string } => {
      const file = FILE_BY_EVENT_NAME[name];
      const url = file === undefined ? undefined : URL_BY_FILE[file];
      const symbols = chars.filter(
        (character) => !VARIATION_SELECTORS.has(character),
      );

      return file === undefined || url === undefined || symbols.length !== 1
        ? undefined
        : { file, url };
    };
    /** Turns matched symbol files into icons. */
    const toIcons = (
      files: readonly (string | undefined)[],
    ): undefined | { file: string; url: string }[] => {
      const icons: { file: string; url: string }[] = [];

      for (const file of files) {
        const url = file === undefined ? undefined : URL_BY_FILE[file];

        if (file === undefined || url === undefined) {
          return undefined;
        }

        icons.push({ file, url });
      }

      return icons;
    };
    const readSymbol = (
      chars: readonly string[],
      index: number,
      leading: boolean,
    ):
      | undefined
      | { icons: { file: string; url: string }[]; length: number } => {
      const { files, length } = findSymbolFiles(chars, index, leading);
      const icons = toIcons(files);

      return icons === undefined ? undefined : { icons, length };
    };
    const toCharacters = (text: string): string[] => {
      const chars: string[] = [];

      for (const character of text) {
        chars.push(character);
      }

      return chars;
    };

    return { readNamedIcon, readSymbol, toCharacters };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
