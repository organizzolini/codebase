import { Button } from "../../../../../../../../ui/button";
import { Input } from "../../../../../../../../ui/input";

import type { ReactNode, SubmitEvent } from "react";

// 🔖 Type

/** The number boxes, and why they cannot be applied. */
export interface BoundsFormProperties {
  /**
   * Why nothing can be applied yet, when nothing can.
   */
  blocked?: string | undefined;
  boxes: readonly {
    label: string;
    onChange: (value: string) => void;
    value: string;
  }[];
  /** Drawn beneath the boxes. */
  children?: ReactNode;
  className?: string | undefined;
  /**
   * What is wrong with what was typed.
   */
  error?: string | undefined;
  onApply: () => void;
}

// 🧩 Component

/**
 * Renders a filter's number boxes, applied by Enter or Apply.
 */
export function BoundsForm(
  properties: Readonly<BoundsFormProperties>,
): ReactNode {
  const {
    blocked,
    boxes,
    children,
    className = "flex flex-col gap-2 p-2",
    error,
    onApply,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const isDisabled = error !== undefined || blocked !== undefined;

  // 💪 Handlers
  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();

    if (!isDisabled) {
      onApply();
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <form
      className={className}
      data-testid="bounds-form"
      onSubmit={handleSubmit}
    >
      {boxes.map(({ label, onChange, value }) => (
        <label
          key={label}
          className="flex items-center gap-2 text-sm"
        >
          <span className="w-12">{label}</span>
          <Input
            onChange={(event) => {
              onChange(event.target.value);
            }}
            step="any"
            type="number"
            value={value}
          />
        </label>
      ))}
      {children}
      {error === undefined ? null : (
        <p
          className="text-destructive text-sm"
          role="alert"
        >
          {error}
        </p>
      )}
      {blocked === undefined ? null : (
        <p
          className="text-muted-foreground text-sm"
          role="status"
        >
          {blocked}
        </p>
      )}
      <Button
        disabled={isDisabled}
        size="sm"
        type="submit"
      >
        Apply
      </Button>
    </form>
  );
}
