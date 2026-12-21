import { Input } from "../../../../../../ui/input";

import type { ReactNode } from "react";

// 🔖 Type

/** A range's bounds, either open when absent. */
export interface RangeBounds {
  end?: number | undefined;
  start?: number | undefined;
}

/** The field's name, its bounds and how they change. */
export interface RangeInputsProperties {
  bounds: RangeBounds;
  name: string;
  onChange: (bounds: RangeBounds) => void;
}

// 🧩 Component

/**
 * Renders a range's start and end as two number boxes; an emptied box opens that bound.
 */
export function RangeInputs(
  properties: Readonly<RangeInputsProperties>,
): ReactNode {
  const { bounds, name, onChange } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const toBound = (text: string): number | undefined =>
    text === "" ? undefined : Number(text);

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
          onChange({ ...bounds, start: toBound(event.target.value) });
        }}
        type="number"
        value={bounds.start ?? ""}
      />
      <Input
        aria-label={`${name} end`}
        className="h-7 w-20"
        onChange={(event) => {
          onChange({ ...bounds, end: toBound(event.target.value) });
        }}
        type="number"
        value={bounds.end ?? ""}
      />
    </>
  );
}
