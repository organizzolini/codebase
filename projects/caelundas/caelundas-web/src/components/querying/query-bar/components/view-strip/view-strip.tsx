import { Eye } from "lucide-react";
import { useMemo, useState } from "react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useFiltering } from "../../../../../hooks/use-query-params/hooks/use-filtering/use-filtering";
import { useGrouping } from "../../../../../hooks/use-query-params/hooks/use-grouping/use-grouping";
import { useSorting } from "../../../../../hooks/use-query-params/hooks/use-sorting/use-sorting";
import { useViewing } from "../../../../../hooks/use-query-params/hooks/use-viewing/use-viewing";
import { CHIP_CLASS_NAME } from "../../../../controls/chip/chip.constants";
import { QueryCascader } from "../../../../controls/query-cascader/query-cascader";
import { TagIcon } from "../../../../tags/tag-icon/tag-icon";
import { EMPTY_EVENT_FILTER } from "../filter-strip/components/event-filter-model/event-filter-tree.constants";
import { toLinkedEventFilter } from "../filter-strip/components/event-filter-model/event-filter-tree.utilities";

import { TITLE } from "./view-strip.constants";
import {
  deriveViewStrip,
  findActiveViewId,
  getViewSelection,
  resolveViews,
  toLinkedSelection,
} from "./view-strip.utilities";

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
  const {
    className,
    effectiveFilter = EMPTY_EVENT_FILTER,
    facets,
  } = properties;

  // 🪝 Hooks
  const [isOpen, setIsOpen] = useState(false);

  const views = useMemo(() => resolveViews(facets), [facets]);
  const { filter } = useFiltering();
  const { sort } = useSorting();
  const { grouping, isDefault } = useGrouping(facets, { effectiveFilter });
  const { handleViewSelect } = useViewing();

  // 🏗 Setup
  const activeId = findActiveViewId(
    views,
    toLinkedSelection({
      effectiveFilter,
      filter,
      grouping,
      isDefaultGrouping: isDefault,
      sort,
    }),
  );
  const { active, activeIcon, items, value } = deriveViewStrip(views, activeId);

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
              onValueChange={([picked]) => {
                const selection = getViewSelection(views, picked);

                if (selection !== undefined) {
                  handleViewSelect({
                    ...selection,
                    filter: toLinkedEventFilter(selection.filter),
                  });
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
