import { useState } from "react";

import { Button, Input } from "@codebase/presentation";

import { ENDS } from "./filter-value-editor.constants";
import { readTexts, toValue } from "./filter-value-editor.utilities";

import type { EventFilterValue } from "../event-filter-model/event-filters.types";
import type { KeyboardEvent, ReactNode } from "react";

// 🔖 Type

/**
 * A value or a range's ends, of one kind.
 */
export interface FilterValueEditorProperties {
  className?: string;
  /**
   * How many values the rule holds: one, or the two ends of a range.
   */
  count: 1 | 2;
  /**
   * Days, numbers or text.
   */
  kind: "date" | "number" | "text";
  /**
   * The field's name, which names each input.
   */
  label: string;
  onApply: (value: EventFilterValue) => void;
  value: EventFilterValue | undefined;
}

// 🧩 Component

/**
 * Renders the input or inputs that set a rule's value; Enter or Apply writes it.
 */
export function FilterValueEditor(
  properties: Readonly<FilterValueEditorProperties>,
): ReactNode {
  const { className, count, kind, label, onApply, value } = properties;

  // 🪝 Hooks
  const [texts, setTexts] = useState<string[]>(() => readTexts(value, count));

  // 🏗 Setup
  const inputType = kind === "date" ? "date" : kind;

  // 💪 Handlers
  const handleChange = (index: number, text: string): void => {
    setTexts((previous) =>
      previous.map((entry, at) => (at === index ? text : entry)),
    );
  };
  const handleApply = (): void => {
    const written = texts.map((text) => toValue(text, kind));

    onApply(count === 1 ? (written[0] ?? null) : written);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleApply();
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="filter-value-editor"
    >
      <div className="flex flex-col gap-2 p-2">
        <div className="flex items-center gap-1.5">
          {texts.map((text, index) => (
            <Input
              key={ENDS[index]}
              aria-label={
                count === 1 ? label : `${label} ${ENDS[index] ?? "to"}`
              }
              onChange={(event) => {
                handleChange(index, event.target.value);
              }}
              onKeyDown={handleKeyDown}
              type={inputType}
              value={text}
            />
          ))}
        </div>
        <div className="flex justify-end">
          <Button
            onClick={handleApply}
            size="sm"
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
