import type { EventQueryItem } from "../../event-query-menu.types";
import type { MouseEvent } from "react";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * Whether a tag starts a root's tags without the root being a row itself, so its name heads them.
 */
export function isRootHeading(
  item: Readonly<EventQueryItem>,
  previous: Readonly<EventQueryItem> | undefined,
): boolean {
  return (
    item.root !== undefined &&
    (item.depth ?? 0) > 0 &&
    previous?.root !== item.root
  );
}

/**
 * Keeps a click in the menu from reaching the event it opened on, which the menu is a React child of.
 */
export function stopMenuClick(event: MouseEvent): void {
  event.stopPropagation();
}
