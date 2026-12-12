import { useState } from "react";

import type { EventFilterValue } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  UseFilterValueEditorOptions,
  UseFilterValueEditorResult,
} from "./use-filter-value-editor.types";
import type { KeyboardEvent } from "react";

// 🧩 Hook

/**
 * Gives the text of a rule's inputs and what typing and applying do: a number input writes a number, a blank nothing.
 */
export function useFilterValueEditor(
  options: Readonly<UseFilterValueEditorOptions>,
): UseFilterValueEditorResult {
  const { count, kind, maximum, minimum, onApply, value } = options;

  // 🪝 Hooks
  const [texts, setTexts] = useState<string[]>(() => readTexts(value, count));

  // 🏗 Setup

  // 💪 Handlers
  const handleChange = (index: number, text: string): void => {
    setTexts((previous) =>
      previous.map((entry, at) => (at === index ? text : entry)),
    );
  };
  const handleApply = (): void => {
    const written = texts.map((text) =>
      toValue(text, { kind, maximum, minimum }),
    );

    // A number held to its bounds reads as the bound, not as what was typed.
    if (kind === "number") {
      setTexts(written.map((entry) => (entry === null ? "" : String(entry))));
    }

    onApply(count === 1 ? (written[0] ?? null) : written);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleApply();
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { handleApply, handleChange, handleKeyDown, texts };
}

// 🔏 Private Functions

/**
 * The text of each input a value fills.
 */
function readTexts(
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
 * What an input's text means: a number within the bounds for a number input, else the text; nothing for a blank.
 */
function toValue(
  text: string,
  input: Readonly<{
    kind: "date" | "number" | "text";
    maximum: number | undefined;
    minimum: number | undefined;
  }>,
): null | number | string {
  if (text.trim() === "") {
    return null;
  }

  const number = Number(text);

  if (input.kind !== "number" || !Number.isFinite(number)) {
    return text;
  }

  return Math.min(
    input.maximum ?? Number.POSITIVE_INFINITY,
    Math.max(input.minimum ?? Number.NEGATIVE_INFINITY, number),
  );
}
