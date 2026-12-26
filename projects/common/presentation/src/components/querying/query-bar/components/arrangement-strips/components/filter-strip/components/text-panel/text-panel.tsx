import { useState } from "react";

import { Button } from "../../../../../../../../ui/button";
import { Input } from "../../../../../../../../ui/input";
import { VALUE_MAXIMUM_LENGTH } from "../../../../../../query-bar.constants";

import type { ReactNode, SubmitEvent } from "react";

// 🔖 Type

/** A text value, its input's name, and what writes it. */
export interface TextPanelProperties {
  /**
   * Why no value can be applied, when none can.
   */
  blocked?: string | undefined;
  className?: string | undefined;
  label: string;
  /** Gives what the box should hold instead, when it refuses the value. */
  onApply: (value: string) => unknown;
  value: string;
}

// 🧩 Component

/**
 * Renders a text filter's input, written only by Enter or Apply.
 */
export function TextPanel(
  properties: Readonly<TextPanelProperties>,
): ReactNode {
  const { blocked, className, label, onApply, value } = properties;

  // 🪝 Hooks
  const [text, setText] = useState(value);

  // 🏗 Setup

  // 💪 Handlers
  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();

    if (blocked === undefined) {
      const back = onApply(text);

      if (typeof back === "string") setText(back);
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="text-panel"
    >
      <form
        className="flex flex-col gap-2 p-2"
        onSubmit={handleSubmit}
      >
        <Input
          aria-label={label}
          enterKeyHint="done"
          maxLength={VALUE_MAXIMUM_LENGTH}
          onChange={(event) => {
            setText(event.target.value);
          }}
          type="text"
          value={text}
        />
        {blocked === undefined ? null : (
          <p
            className="text-muted-foreground text-sm"
            role="status"
          >
            {blocked}
          </p>
        )}
        <Button
          disabled={blocked !== undefined}
          size="sm"
          type="submit"
        >
          Apply
        </Button>
      </form>
    </div>
  );
}
