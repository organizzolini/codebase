import {
  FILE_BY_SYMBOL,
  FILES_BY_COMPOSITE_SYMBOL,
  URL_BY_FILE,
  VARIATION_SELECTORS,
} from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.constants";
import {
  SPACES,
  WORD_START,
} from "../../../../../layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.constants";

// 🌎 Public Functions

/** Resolves a Caelundas symbol string into its ordered icon asset files and URLs. */
export function resolveSkyfieldIconFiles(
  symbols: string,
): readonly { file: string; url: string }[] {
  const icons: { file: string; url: string }[] = [];

  for (const character of symbols) {
    if (VARIATION_SELECTORS.has(character)) {
      continue;
    }

    const files = FILES_BY_COMPOSITE_SYMBOL[character] ?? [
      FILE_BY_SYMBOL[character],
    ];

    for (const file of files) {
      const url = file === undefined ? undefined : URL_BY_FILE[file];

      if (file !== undefined && url !== undefined) {
        icons.push({ file, url });
      }
    }
  }

  return icons;
}

/** Splits leading event symbols from an English event name, matching `useEventLabel`. */
export function splitEventLabelSymbols(text: string): {
  label: string;
  symbols: string;
} {
  const boundary = text.search(WORD_START);
  const symbols =
    boundary <= 0 ? "" : text.slice(0, boundary).replaceAll(SPACES, "");

  return symbols === ""
    ? { label: text, symbols: "" }
    : { label: text.slice(boundary).trim(), symbols };
}

// 🔏 Private Functions
