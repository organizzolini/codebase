import { useId, useState } from "react";

import { Button } from "../../../../../../ui/button";
import { Checkbox } from "../../../../../../ui/checkbox";
import { Input } from "../../../../../../ui/input";

import type {
  QueryRangeFilter,
  QueryRangeLimits,
} from "../../../../query-bar.types";
import type { ReactNode, SubmitEvent } from "react";

// 🔖 Type

/** The range's bounds, and what writes new ones. */
export interface RangePanelProperties {
  bounds: QueryRangeFilter;
  className?: string | undefined;
  /**
   * What typed bounds must keep to; the form refuses others.
   */
  limits?: QueryRangeLimits | undefined;
  onApply: (bounds: QueryRangeFilter) => void;
  /**
   * Why no bounds can be applied inside, or outside, when none can.
   */
  toBlocked?: ((outside: boolean) => string | undefined) | undefined;
}

// 🧩 Component

/**
 * Renders a range's From and Below boxes and Outside, written by Enter or Apply; an empty box is open.
 */
export function RangePanel(
  properties: Readonly<RangePanelProperties>,
): ReactNode {
  const {
    bounds,
    className = "flex flex-col gap-2 p-2",
    onApply,
    toBlocked,
  } = properties;
  const { maximum, minimum, step = "any" } = properties.limits ?? {};

  // 🪝 Hooks
  const outsideId = useId();
  const [from, setFrom] = useState(String(bounds.start ?? ""));
  const [below, setBelow] = useState(String(bounds.end ?? ""));
  const [outside, setOutside] = useState(bounds.outside === true);

  // 🏗 Setup
  // Clearing a bounded range's boxes removes it, which no cap refuses.
  const isCleared =
    from === "" && below === "" && (bounds.start ?? bounds.end) !== undefined;
  const blocked = isCleared ? undefined : toBlocked?.(outside);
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
        // Outside no bounds would be no rule.
        ...(outside && (from !== "" || below !== "") ? { outside } : {}),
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
            max={maximum}
            min={minimum}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            step={step}
            type="number"
            value={value}
          />
        </label>
      ))}
      <div className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={outside}
          id={outsideId}
          onCheckedChange={setOutside}
        />
        <label htmlFor={outsideId}>Outside</label>
      </div>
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
