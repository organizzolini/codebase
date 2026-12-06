import { LayoutDashboard } from "lucide-react";
import { useState } from "react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { LAYOUT_LABELS } from "../../../../../hooks/layout/use-layout-params/layout-names.constants";
import { useLayoutStrip } from "../../../../../hooks/params/use-query-params/hooks/use-layout-strip/use-layout-strip";
import { CHIP_CLASS_NAME } from "../../../../controls/chip/chip.constants";
import { QueryCascader } from "../../../../controls/query-cascader/query-cascader";

import {
  LAYOUT_ICONS,
  LAYOUT_MENU_TITLE,
  LAYOUT_TREE_CLASS_NAME,
} from "./layout-strip.constants";

import type { LayoutName } from "../../../../../hooks/layout/use-layout-params/layout-names.types";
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
  const {
    expanded,
    handleExpandedChange,
    handleValueChange,
    items,
    selectable,
    value,
  } = useLayoutStrip({ layout, timeZone });
  const [isOpen, setIsOpen] = useState(false);

  // 🏗 Setup

  // 💪 Handlers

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
              expanded={expanded}
              items={items}
              mode="tree"
              onExpandedChange={handleExpandedChange}
              onValueChange={handleValueChange}
              placeholder="Search layouts..."
              selectable={selectable}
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
