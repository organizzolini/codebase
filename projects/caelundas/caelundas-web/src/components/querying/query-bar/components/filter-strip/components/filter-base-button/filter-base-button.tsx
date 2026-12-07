import { useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useFilterStrip } from "../../../../../../../hooks/filter-strip/use-filter-strip/use-filter-strip";
import { FilterCascader } from "../../../../../../controls/query-cascader/components/filter-cascader/filter-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../../../../controls/query-cascader/query-cascader.constants";
import { TITLE } from "../../filter-strip.constants";

import type {
  EventFilterField,
  EventFilterQuery,
} from "../event-filter-model/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Filter choices and the active query. */
export interface FilterBaseButtonProperties {
  activeCount: number;
  fields: readonly EventFilterField[];
  joined: boolean;
  offered: readonly EventFilterField[];
  onDateOpen: (() => void) | null;
  onQueryChange: (query: EventFilterQuery) => void;
  query: EventFilterQuery;
}

// 🧩 Component

/** Opens the filter tree and closes it before opening the date picker. */
export function FilterBaseButton(
  properties: Readonly<FilterBaseButtonProperties>,
): ReactNode {
  const {
    activeCount,
    fields,
    joined,
    offered,
    onDateOpen,
    onQueryChange,
    query,
  } = properties;

  // 🪝 Hooks
  const [isOpen, setIsOpen] = useState(false);
  const { createDateOpener, renderFiltersButton } = useFilterStrip();
  // 🏗 Setup
  // 💪 Handlers
  // ♻️ Lifecycle
  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <Popover
      onOpenChange={setIsOpen}
      open={isOpen}
    >
      <PopoverTrigger render={renderFiltersButton(activeCount, joined)} />
      <PopoverContent
        align="start"
        aria-label={TITLE}
        className={FACET_POPOVER_CLASS_NAME}
        sideOffset={8}
      >
        <FilterCascader
          fields={fields}
          offered={offered}
          onDateOpen={createDateOpener(onDateOpen, setIsOpen)}
          onQueryChange={onQueryChange}
          query={query}
        />
      </PopoverContent>
    </Popover>
  );
}
