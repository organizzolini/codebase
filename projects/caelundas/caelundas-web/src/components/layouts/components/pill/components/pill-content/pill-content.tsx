import { ChevronDown, ChevronRight } from "lucide-react";

import {
  PILL_CARET_CLASS_NAME,
  PILL_COUNT_CLASS_NAME,
} from "../../pill.constants";

import type { ReactNode } from "react";

// 🔖 Type

/**
 * What a pill says: its icon, label, count and extras.
 */
export interface PillContentProperties {
  children?: ReactNode;
  className?: string;
  count?: number | undefined;
  dense: boolean;
  expanded?: boolean | undefined;
  icon?: ReactNode;
  /**
   * Whether the pill is a button, which draws its chevron.
   */
  isButton: boolean;
  label?: string | undefined;
  labelClassName: string;
}

// 🧩 Component

/**
 * The inside of a pill: a chevron when it presses, its icon, its label unless dense, its count and extras.
 */
export function PillContent(
  properties: Readonly<PillContentProperties>,
): ReactNode {
  const {
    children,
    className,
    count,
    dense,
    expanded,
    icon,
    isButton,
    label,
    labelClassName,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const Chevron = expanded === true ? ChevronDown : ChevronRight;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="pill-content"
      style={{ display: "contents" }}
    >
      {isButton && !dense ? (
        <span
          className={`${PILL_CARET_CLASS_NAME} ${icon === undefined ? "" : "@max-[3.5rem]:hidden"}`.trim()}
          data-testid="pill-caret"
        >
          <Chevron
            aria-hidden="true"
            className="size-3"
          />
        </span>
      ) : null}
      {icon}
      {dense || label === undefined ? null : (
        <span className={labelClassName}>{label}</span>
      )}
      {children}
      {count === undefined ? null : (
        <span
          className={PILL_COUNT_CLASS_NAME}
          data-testid="pill-count"
        >
          {count}
        </span>
      )}
    </div>
  );
}
