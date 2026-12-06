import { Eye } from "lucide-react";
import { useState } from "react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useViewStrip } from "../../../../../hooks/params/use-query-params/hooks/use-view-strip/use-view-strip";
import { CHIP_CLASS_NAME } from "../../../../controls/chip/chip.constants";
import { QueryCascader } from "../../../../controls/query-cascader/query-cascader";
import { TagIcon } from "../../../../tags/tag-icon/tag-icon";

import { TITLE } from "./view-strip.constants";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../filter-strip/components/event-filter-model/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The facets and the opening filter.
 */
export interface ViewStripProperties {
  className?: string;
  /** What a link naming no filter stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
}

// 🧩 Component

/** Renders the View button, opening a searchable list of views, joined to a chip naming the one the link matches, else Custom. */
export function ViewStrip(
  properties: Readonly<ViewStripProperties>,
): ReactNode {
  const { className, effectiveFilter, facets } = properties;

  // 🪝 Hooks
  const [isOpen, setIsOpen] = useState(false);
  const { active, activeIcon, handleValueChange, items, value } = useViewStrip({
    effectiveFilter,
    facets,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="view-strip"
    >
      <ButtonGroup aria-label="Saved view">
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
                <Eye aria-hidden="true" />
                {TITLE}
              </Button>
            }
          />
          <PopoverContent
            align="start"
            aria-label="Search views"
            className="w-80 max-w-[90vw] p-0"
          >
            <QueryCascader
              items={items}
              onValueChange={(next) => {
                if (handleValueChange(next)) {
                  setIsOpen(false);
                }
              }}
              placeholder="Search views"
              value={value}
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
          <TagIcon name={activeIcon} />
          {active}
        </Button>
      </ButtonGroup>
    </div>
  );
}
