// 🌎 Public Functions

import type { EventFilterValue } from "../event-filter-model/event-filters.types";

/**
 * The text of each input a value fills.
 */
export function readTexts(
  value: EventFilterValue | undefined,
  count: 1 | 2,
): string[] {
  const items = Array.isArray(value) ? value : [value];
  const texts: string[] = [];

  for (let index = 0; index < count; index += 1) {
    const item = items[index];

    texts.push(item === null || item === undefined ? "" : String(item));
  }

  return texts;
}

/**
 * What an input's text means: a number for a number input, else the text; nothing for a blank.
 */
export function toValue(
  text: string,
  kind: "date" | "number" | "text",
): null | number | string {
  if (text.trim() === "") {
    return null;
  }

  const number = Number(text);

  return kind === "number" && Number.isFinite(number) ? number : text;
}

// 🔏 Private Functions
