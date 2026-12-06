import { useMemo, useState } from "react";

import { findToggledLeaf } from "../../../../../components/page/calendar-display-menu/calendar-display-menu.utilities";
import { useCalendarDisplay } from "../../../../calendar/use-calendar-display/use-calendar-display";

import {
  applyLayoutLeaf,
  createLayoutItems,
  isLayoutChoice,
  toForcedBranches,
  toLayoutValue,
  toOpenBranches,
} from "./use-layout-strip.utilities";

import type {
  UseLayoutStripProperties,
  UseLayoutStripResult,
} from "./use-layout-strip.types";

// 🧩 Hook

/**
 * Reads the layout and the timeline's scale from the link, and writes a layout or scale picked in the Layout strip.
 */
export function useLayoutStrip(
  properties: Readonly<UseLayoutStripProperties>,
): UseLayoutStripResult {
  const { layout, timeZone } = properties;

  // 🪝 Hooks
  const { handlers, state } = useCalendarDisplay(timeZone);
  const [opened, setOpened] = useState<string[]>([]);

  // 🏗 Setup
  const items = createLayoutItems();
  const value = useMemo(
    () => toLayoutValue(layout, state.scale),
    [layout, state.scale],
  );
  const expanded = useMemo(
    () => toOpenBranches(opened, layout),
    [layout, opened],
  );

  // 💪 Handlers
  const handleValueChange = (next: string[]): void => {
    const leaf = findToggledLeaf(value, next);

    if (leaf !== undefined) {
      applyLayoutLeaf(leaf, { handlers, layout });
    }
  };
  const handleExpandedChange = (next: string[]): void => {
    const forced = toForcedBranches(layout);

    setOpened(next.filter((branch) => !forced.includes(branch)));
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    expanded,
    handleExpandedChange,
    handleValueChange,
    items,
    selectable: isLayoutChoice,
    value,
  };
}
