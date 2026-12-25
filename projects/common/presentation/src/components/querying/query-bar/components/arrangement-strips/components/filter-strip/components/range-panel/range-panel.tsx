import { useId, useState } from "react";

import { Checkbox } from "../../../../../../../../ui/checkbox";
import { BoundsForm } from "../bounds-form/bounds-form";

import type {
  QueryRangeFilter,
  QueryRangeLimits,
} from "../../../../../../query-bar.types";
import type { ReactNode } from "react";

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
  const { bounds, className, limits, onApply, toBlocked } = properties;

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
  const handleApply = (): void => {
    onApply({
      ...(from === "" ? {} : { start: Number(from) }),
      ...(below === "" ? {} : { end: Number(below) }),
      // Outside no bounds would be no rule.
      ...(outside && (from !== "" || below !== "") ? { outside } : {}),
    });
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <BoundsForm
      blocked={blocked}
      boxes={boxes}
      className={className}
      error={isEmptyRange ? "From must be less than Below." : undefined}
      limits={limits}
      onApply={handleApply}
      testId="range-panel"
    >
      <div className="flex items-center gap-2 text-sm">
        <Checkbox
          checked={outside}
          id={outsideId}
          onCheckedChange={setOutside}
        />
        <label htmlFor={outsideId}>Outside</label>
      </div>
    </BoundsForm>
  );
}
