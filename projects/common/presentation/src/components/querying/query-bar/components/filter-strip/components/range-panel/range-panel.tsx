import { useState } from "react";

import { Button } from "../../../../../../ui/button";
import { Input } from "../../../../../../ui/input";

import type { QueryRangeBounds } from "../../../../query-bar.types";
import type { ReactNode, SubmitEvent } from "react";

// 🔖 Type

/** The range's bounds, and what writes new ones. */
export interface RangePanelProperties {
  /**
   * Why no bounds can be applied, when none can.
   */
  blocked?: string | undefined;
  bounds: QueryRangeBounds;
  className?: string | undefined;
  onApply: (bounds: QueryRangeBounds) => void;
}

// 🧩 Component

/**
 * Renders a range's From and Below boxes, written only by Enter or Apply; an empty box leaves that bound open.
 */
export function RangePanel(
  properties: Readonly<RangePanelProperties>,
): ReactNode {
  const {
    blocked,
    bounds,
    className = "flex flex-col gap-2 p-2",
    onApply,
  } = properties;

  // 🪝 Hooks
  const [from, setFrom] = useState(String(bounds.start ?? ""));
  const [below, setBelow] = useState(String(bounds.end ?? ""));

  // 🏗 Setup
  const isEmptyRange =
    from !== "" && below !== "" && Number(from) >= Number(below);
  const boxes = [
    { label: "From", onChange: setFrom, value: from },
    { label: "Below", onChange: setBelow, value: below },
  ];

  // 💪 Handlers
  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();

    if (!isEmptyRange && blocked === undefined) {
      onApply({
        ...(from === "" ? {} : { start: Number(from) }),
        ...(below === "" ? {} : { end: Number(below) }),
      });
    }
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <form
      className={className}
      data-testid="range-panel"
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
      {isEmptyRange ? (
        <p
          className="text-destructive text-sm"
          role="alert"
        >
          From must be less than Below.
        </p>
      ) : null}
      {blocked === undefined ? null : (
        <p
          className="text-muted-foreground text-sm"
          role="status"
        >
          {blocked}
        </p>
      )}
      <Button
        disabled={isEmptyRange || blocked !== undefined}
        size="sm"
        type="submit"
      >
        Apply
      </Button>
    </form>
  );
}
