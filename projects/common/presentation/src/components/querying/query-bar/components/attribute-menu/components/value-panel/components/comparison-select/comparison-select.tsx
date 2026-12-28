import type { AttributeComparison } from "../../../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The comparisons offered, the one picked, and what picks another. */
export interface ComparisonSelectProperties {
  className?: string | undefined;
  comparisons: readonly AttributeComparison[];
  onPick: (value: string) => void;
  value: string;
}

// 🧩 Component

/**
 * Renders the select of a typed attribute's comparisons.
 */
export function ComparisonSelect(
  properties: Readonly<ComparisonSelectProperties>,
): ReactNode {
  const {
    className = "border-input bg-background m-2 mb-0 min-h-9 rounded-md border px-2 text-sm",
    comparisons,
    onPick,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <select
      aria-label="Comparison"
      className={className}
      data-testid="comparison-select"
      onChange={(event) => {
        onPick(event.target.value);
      }}
      value={value}
    >
      {comparisons.map((comparison) => (
        <option
          key={comparison.value}
          value={comparison.value}
        >
          {comparison.label}
        </option>
      ))}
    </select>
  );
}
