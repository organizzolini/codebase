import { Skeleton } from "@codebase/presentation";

import { useListKeys } from "../../hooks/use-list-keys/use-list-keys";

import { SHAPE_CLASS_NAMES } from "./layout-group-placeholder.constants";

import type { LayoutGroupPlaceholderShape } from "./layout-group-placeholder.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Placeholder count, shape and class name.
 */
export interface LayoutGroupPlaceholderProperties {
  className?: string;
  /** How many stand-ins to draw. */
  count: number;
  /** Whether screen readers hear it loading; they do by default. */
  isAnnounced?: boolean;
  /** The shape each stand-in takes: a card, a pill or a table row. */
  shape: LayoutGroupPlaceholderShape;
}

// 🧩 Component

/**
 * Draws `count` skeletons of a shape while a group's contents load, announced as a loading status unless `isAnnounced` is false.
 */
export function LayoutGroupPlaceholder(
  properties: Readonly<LayoutGroupPlaceholderProperties>,
): ReactNode {
  const { className, count, isAnnounced = true, shape } = properties;

  // 🪝 Hooks
  const { keys } = useListKeys(`placeholder-${shape}`, count);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={isAnnounced ? "Loading" : undefined}
      className={className}
      data-testid="layout-group-placeholder"
      role={isAnnounced ? "status" : undefined}
    >
      {keys.map((key) => (
        <Skeleton
          key={key}
          aria-hidden="true"
          className={SHAPE_CLASS_NAMES[shape]}
        />
      ))}
    </div>
  );
}
