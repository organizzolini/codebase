import { useCallback } from "react";

import {
  FILE_BY_DECAN,
  FILE_BY_LEADING_SYMBOL,
  FILE_BY_SYMBOL,
  FILES_BY_COMPOSITE_SYMBOL,
  FILES_BY_NAMED_SYMBOL,
  KEYCAP,
  URL_BY_FILE,
} from "../../use-event-icons.constants";

import type {
  SymbolContext,
  SymbolIcon,
  UseSymbolIconsResult,
} from "./use-symbol-icons.types";

// 🧩 Hook

/**
 * Finds the icon files a symbol is drawn with, and the icons they make.
 */
export function useSymbolIcons(): UseSymbolIconsResult {
  // 🪝 Hooks

  // 🏗 Setup
  const findSymbolFiles = useCallback(
    (
      chars: readonly string[],
      index: number,
      { leading, name = "" }: Readonly<SymbolContext>,
    ): { files: readonly (string | undefined)[]; length: number } => {
      const character = chars.slice(index, index + 1).join("");
      const decan = FILE_BY_DECAN[character];
      const skip = chars[index + 1] === "\uFE0F" ? 2 : 1;

      if (decan !== undefined && chars[index + skip] === KEYCAP) {
        return {
          files: toNamedFiles(character, name, [decan]),
          length: skip + 1,
        };
      }

      const leadingFile = leading
        ? FILE_BY_LEADING_SYMBOL[character]
        : undefined;

      return {
        files: toNamedFiles(
          character,
          name,
          FILES_BY_COMPOSITE_SYMBOL[character] ?? [
            leadingFile ?? FILE_BY_SYMBOL[character],
          ],
        ),
        length: 1,
      };
    },
    [],
  );

  const toIcons = useCallback(
    (files: readonly (string | undefined)[]): SymbolIcon[] | undefined => {
      const icons: SymbolIcon[] = [];

      for (const file of files) {
        const url = file === undefined ? undefined : URL_BY_FILE[file];

        if (file === undefined || url === undefined) {
          return undefined;
        }

        icons.push({ file, url });
      }

      return icons;
    },
    [],
  );

  const readSymbol = useCallback(
    (
      chars: readonly string[],
      index: number,
      context: Readonly<SymbolContext>,
    ): undefined | { icons: SymbolIcon[]; length: number } => {
      const { files, length } = findSymbolFiles(chars, index, context);
      const icons = toIcons(files);

      return icons === undefined ? undefined : { icons, length };
    },
    [findSymbolFiles, toIcons],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findSymbolFiles, readSymbol, toIcons };
}

// 🔏 Private Functions

/**
 * The files a shared symbol takes from the event's name, else the ones given.
 */
function toNamedFiles(
  symbol: string,
  name: string,
  files: readonly (string | undefined)[],
): readonly (string | undefined)[] {
  const words = name.toLowerCase();

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [part, named] of FILES_BY_NAMED_SYMBOL[symbol] ?? []) {
    if (words.includes(part)) {
      return named;
    }
  }

  return files;
}
