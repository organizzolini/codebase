import { useQueryStripFacet } from "../../../../../../../hooks/query-strip/use-query-strip-facet/use-query-strip-facet";
import { useSortLabels } from "../../../../../../../hooks/query-strip/use-sort-strip/hooks/use-sort-labels/use-sort-labels";
import { useSortStrip } from "../../../../../../../hooks/query-strip/use-sort-strip/use-sort-strip";
import { StripChip } from "../../../../../../controls/chip/components/strip-chip/strip-chip";
import { DEFAULT_SORT_LABEL, SORT_EXPANDED } from "../../sort-strip.constants";
import { toUrlDirection } from "../../sort-strip.utilities";

import type {
  EventSortLevelInput,
  MetricFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type { EventGroupField } from "../../../group-strip/components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** A sort chip and the tree it edits. */
export interface SortFacetButtonProperties {
  bySlug: ReadonlyMap<string, MetricFieldsFragment>;
  current: EventSortLevelInput;
  fields: readonly EventGroupField[];
  index: number;
  isDefault: boolean;
  items: CascaderNode[];
  onSortChange: (sorts: EventSortLevelInput[] | undefined) => void;
  sorts: readonly EventSortLevelInput[];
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
  const { createFacetMenu, keepHiddenValues } = useQueryStripFacet();
  const { getSortChipIcon, labelSortChip, pathSort } = useSortLabels();
  const {
    createSortChipActions,
    isSortChoice,
    replaceSortAt,
    toSorts,
    toSortValue,
  } = useSortStrip();
  // 🏗 Setup
  // 💪 Handlers
  // ♻️ Lifecycle
  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <StripChip
      direction={toUrlDirection(current.sortDirection)}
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
