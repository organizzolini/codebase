import { StripChip } from "../../../../../../controls/chip/components/strip-chip/strip-chip";
import { keepHiddenValues } from "../../../../../../controls/query-cascader/query-cascader.utilities";
import { createFacetMenu } from "../../../query-strip-facet/query-strip-facet.utilities";
import { DEFAULT_SORT_LABEL, SORT_EXPANDED } from "../../sort-strip.constants";
import {
  createSortChipActions,
  getSortChipIcon,
  isSortChoice,
  labelSortChip,
  pathSort,
  replaceSortAt,
  toSorts,
  toSortValue,
} from "../../sort-strip.utilities";

import type { MetricFieldsFragment } from "../../../../../../../graphql/generated/operations";
import type { EventGroupField } from "../../../group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../group-strip/components/event-group-tree/event-group-tree.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** A sort chip and the tree it edits. */
export interface SortFacetButtonProperties {
  bySlug: ReadonlyMap<string, MetricFieldsFragment>;
  current: GroupSort;
  fields: readonly EventGroupField[];
  index: number;
  isDefault: boolean;
  items: CascaderNode[];
  onSortChange: (sorts: GroupSort[] | undefined) => void;
  sorts: readonly GroupSort[];
}

// 🧩 Component

/** Edits one sort, or applies a branch action to the full sort list. */
export function SortFacetButton(
  properties: Readonly<SortFacetButtonProperties>,
): ReactNode {
  const {
    bySlug,
    current,
    fields,
    index,
    isDefault,
    items,
    onSortChange,
    sorts,
  } = properties;

  // 🪝 Hooks
  // 🏗 Setup
  // 💪 Handlers
  // ♻️ Lifecycle
  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <StripChip
      direction={current.direction}
      icon={getSortChipIcon(current, fields, bySlug)}
      label={
        isDefault ? DEFAULT_SORT_LABEL : labelSortChip(current, fields, bySlug)
      }
      menu={createFacetMenu(items, {
        defaultExpanded: SORT_EXPANDED,
        onPick: (picked) => {
          onSortChange(replaceSortAt(sorts, index, picked));
        },
        relationSelection: {
          onValueChange: (next) => {
            onSortChange(
              toSorts(keepHiddenValues(next, toSortValue(sorts), items), sorts),
            );
          },
          value: toSortValue(sorts),
        },
        selectable: isSortChoice,
        value: toSortValue([current]),
        verb: "Sort",
      })}
      {...createSortChipActions(sorts, index, { isDefault, onSortChange })}
      placeholder="Sort by..."
      title={pathSort(current, fields)}
    />
  );
}
