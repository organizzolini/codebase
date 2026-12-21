import { Input } from "../../../../../../ui/input";
import { toBounds } from "../../filter-tree.utilities";

import type { QueryRangeBounds } from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The field's name, its bounds and how they change. */
export interface RangeInputsProperties {
  bounds: QueryRangeBounds;
  name: string;
  onChange: (bounds: QueryRangeBounds) => void;
}

// 🔏 Private Functions

/**
 * Renders a range's start and end as two number boxes; an emptied box opens that bound.
 */
export function RangeInputs(
  properties: Readonly<RangeInputsProperties>,
): ReactNode {
  const { bounds, name, onChange } = properties;

  // 🪝 Hooks

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      <Input
        aria-label={`${name} start`}
        className="h-7 w-20"
        onChange={(event) => {
          onChange(toBounds(toBound(event.target.value), bounds.end));
        }}
        type="number"
        value={bounds.start ?? ""}
      />
      <Input
        aria-label={`${name} end`}
        className="h-7 w-20"
        onChange={(event) => {
          onChange(toBounds(bounds.start, toBound(event.target.value)));
        }}
        type="number"
        value={bounds.end ?? ""}
      />
    </>
  );
}

// 🧩 Component

/** A bound from what is typed; an empty box is an open bound. */
function toBound(text: string): number | undefined {
  return text === "" ? undefined : Number(text);
}
