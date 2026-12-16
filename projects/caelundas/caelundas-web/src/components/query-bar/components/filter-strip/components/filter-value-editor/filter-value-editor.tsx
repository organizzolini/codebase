import { Button, Input } from "@codebase/presentation";

import { ENDS } from "./filter-value-editor.constants";
import { useFilterValueEditor } from "./hooks/use-filter-value-editor/use-filter-value-editor";

import type { EventFilterValue } from "../../../../../../hooks/use-filter-query/event-filters.types";
import type { ReactNode } from "react";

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
  /**
   * The most a number input takes.
   */
  maximum?: number | undefined;
  /**
   * The least a number input takes.
   */
  minimum?: number | undefined;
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
  const { className, count, kind, label, maximum, minimum, onApply, value } =
    properties;

  // 🪝 Hooks
  const { handleApply, handleChange, handleKeyDown, texts } =
    useFilterValueEditor({ count, kind, maximum, minimum, onApply, value });

  // 🏗 Setup
  const inputType = kind === "date" ? "date" : kind;

  // 💪 Handlers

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
              max={maximum}
              min={minimum}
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
