import type { ReactNode } from "react";

// 🔖 Type

/**
 * What a time label menu's item shows.
 */
export interface TimeLabelOptionProperties {
  className?: string;
  icon: ReactNode;
  /**
   * Names the level it opens, such as "Open week".
   */
  label: string;
}

// 🧩 Component

/**
 * What one item of a time label's menu shows: a level's icon and name.
 */
export function TimeLabelOption(
  properties: Readonly<TimeLabelOptionProperties>,
): ReactNode {
  const { className, icon, label } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="time-label-option"
    >
      {icon}
      {label}
    </div>
  );
}
