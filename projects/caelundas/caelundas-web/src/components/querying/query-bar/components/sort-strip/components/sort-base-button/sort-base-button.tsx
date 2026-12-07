import { ArrowUpDown } from "lucide-react";

import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useQueryCascader } from "../../../../../../../hooks/cascader/use-query-cascader/use-query-cascader";
import { useSortStrip } from "../../../../../../../hooks/query-strip/use-sort-strip/use-sort-strip";
import { QueryCascader } from "../../../../../../controls/query-cascader/query-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../../../../controls/query-cascader/query-cascader.constants";
import { SORT_EXPANDED, TITLE } from "../../sort-strip.constants";

import type { GroupSort } from "../../../group-strip/components/event-group-tree/event-group-tree.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** Sort choices and the active sorts. */
export interface SortBaseButtonProperties {
  items: CascaderNode[];
  onSortChange: (sorts: GroupSort[] | undefined) => void;
  sorts: readonly GroupSort[];
}

// 🧩 Component

/** Opens the tree for editing all sorts. */
export function SortBaseButton(
  properties: Readonly<SortBaseButtonProperties>,
): ReactNode {
  const { items, onSortChange, sorts } = properties;

  // 🪝 Hooks
  const { keepHiddenValues } = useQueryCascader();
  const { isSortChoice, toSorts, toSortValue } = useSortStrip();
  // 🏗 Setup
  // 💪 Handlers
  // ♻️ Lifecycle
  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            size="sm"
            variant="outline"
          >
            <ArrowUpDown aria-hidden="true" />
            {TITLE}
          </Button>
        }
      />
      <PopoverContent
        align="start"
        aria-label="Sort by"
        className={FACET_POPOVER_CLASS_NAME}
      >
        <QueryCascader
          cascade={false}
          defaultExpanded={SORT_EXPANDED}
          items={items}
          mode="tree"
          onValueChange={(next) => {
            onSortChange(
              toSorts(keepHiddenValues(next, toSortValue(sorts), items), sorts),
            );
          }}
          placeholder="Sort by..."
          selectable={isSortChoice}
          value={toSortValue(sorts)}
          verb="Sort"
          multiple
          parentBoxes
        />
      </PopoverContent>
    </Popover>
  );
}
