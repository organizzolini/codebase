import { LayoutDashboard } from "lucide-react";
import { useState } from "react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useCalendarDisplay } from "../../../hooks/use-calendar-display/use-calendar-display";
import { CHIP_CLASS_NAME } from "../../calendar-controls/calendar-display-menu/calendar-display-menu.constants";
import { findToggledLeaf } from "../../calendar-controls/calendar-display-menu/calendar-display-menu.utilities";
import { LAYOUT_LABELS } from "../../calendar-display/events-calendar/components/layout-names/layout-names.constants";
import { QueryCascader } from "../../query-pickers/query-cascader/query-cascader";

import {
  LAYOUT_ICONS,
  LAYOUT_MENU_TITLE,
  LAYOUT_TREE_CLASS_NAME,
} from "./layout-strip.constants";
import {
  applyLayoutLeaf,
  createLayoutItems,
  isLayoutChoice,
  toForcedBranches,
  toLayoutValue,
  toOpenBranches,
} from "./layout-strip.utilities";

import type { LayoutName } from "../../calendar-display/events-calendar/components/layout-names/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Props: zone and the layout shown. */
export interface LayoutStripProperties {
  className?: string;
  layout: LayoutName;
  timeZone: string;
}

// 🧩 Component

/** Renders the Layout button, opening a searchable Cascader of the layouts, joined to a chip naming the one shown. */
export function LayoutStrip(
  properties: Readonly<LayoutStripProperties>,
): ReactNode {
  const { className, layout, timeZone } = properties;
  const LayoutIcon = LAYOUT_ICONS[layout];

  // 🪝 Hooks
  const { handlers, state } = useCalendarDisplay(timeZone);
  const [isOpen, setIsOpen] = useState(false);
  const [opened, setOpened] = useState<string[]>([]);

  // 🏗 Setup
  const value = toLayoutValue(layout, state.scale);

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

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-strip"
    >
      <ButtonGroup aria-label={LAYOUT_MENU_TITLE}>
        <Popover
          onOpenChange={setIsOpen}
          open={isOpen}
        >
          <PopoverTrigger
            render={
              <Button
                size="sm"
                variant="outline"
              >
                <LayoutDashboard aria-hidden="true" />
                {LAYOUT_MENU_TITLE}
              </Button>
            }
          />
          <PopoverContent
            align="start"
            aria-label="Layout options"
            className="w-72 max-w-[95vw] p-0"
          >
            <QueryCascader
              cascade={false}
              className={LAYOUT_TREE_CLASS_NAME}
              expanded={toOpenBranches(opened, layout)}
              items={createLayoutItems()}
              mode="tree"
              onExpandedChange={handleExpandedChange}
              onValueChange={handleValueChange}
              placeholder="Search layouts..."
              selectable={isLayoutChoice}
              value={value}
              multiple
            />
          </PopoverContent>
        </Popover>
        <Button
          className={CHIP_CLASS_NAME}
          onClick={() => {
            setIsOpen(true);
          }}
          size="sm"
          variant="outline"
        >
          <LayoutIcon aria-hidden="true" />
          {LAYOUT_LABELS[layout]}
        </Button>
      </ButtonGroup>
    </div>
  );
}
