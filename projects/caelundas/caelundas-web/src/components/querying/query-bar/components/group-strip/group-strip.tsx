import { use, useMemo } from "react";

import { useGrouping } from "../../../../../hooks/use-query-params/hooks/use-grouping/use-grouping";
import { PickedGroupChips } from "../../../../controls/chip/components/strip-chip/components/picked-group-chips/picked-group-chips";
import { TableGroupsContext } from "../../../../layouts/table/components/table-groups-provider/table-groups-provider.constants";
import { QueryStripBase } from "../query-strip-base/query-strip-base";

import {
  createEventGroupFields,
  getDefaultGrouping,
  getRootGrouping,
  resolveEventGrouping,
} from "./components/event-group-model/event-group-fields.utilities";
import { GroupBaseButton } from "./components/group-base-button/group-base-button";
import { GroupFacetButtons } from "./components/group-facet-buttons/group-facet-buttons";
import { createGroupHandlers } from "./components/group-strip-replace/group-strip-replace.utilities";
import {
  listGroupChipNames,
  toGroupRuns,
  toRunLevels,
} from "./components/group-strip-runs/group-strip-runs.utilities";
import { TITLE } from "./group-strip.constants";
import { createGroupItems, getGroupHint } from "./group-strip.utilities";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/use-layout-params/layout-names.types";
import type { EventFilterQuery } from "../filter-strip/components/event-filter-model/event-filters.types";
import type { StripFold } from "../query-strip-base/query-strip-base.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The data's facets and layout; the grouping is the link's.
 */
export interface GroupStripProperties {
  className?: string;
  /** The filter the calendar opens on, which a link naming none stands for. */
  effectiveFilter?: EventFilterQuery | undefined;
  facets: readonly FacetFieldsFragment[];
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Group button, opening a searchable list to group by, joined to one chip per level. */
export function GroupStrip(
  properties: Readonly<GroupStripProperties>,
): ReactNode {
  const { className, effectiveFilter, facets, fold, layout } = properties;

  // 🪝 Hooks
  const { state } = use(TableGroupsContext);
  const {
    grouping: levels,
    handleGroupingChange: onGroupingChange,
    isDefault: isDefaultGrouping,
  } = useGrouping(facets, { effectiveFilter });
  const { defaultLevels, fields, grouping } = useMemo(() => {
    const all = createEventGroupFields(facets);

    return {
      defaultLevels: [...getDefaultGrouping(all).keys()],
      fields: all,
      grouping: isDefaultGrouping
        ? getRootGrouping(all)
        : resolveEventGrouping(levels, all),
    };
  }, [facets, isDefaultGrouping, levels]);

  // 🏗 Setup
  const { items, runLevels, runs } = useMemo(() => {
    const grouped = toGroupRuns(grouping);

    return {
      items: createGroupItems(fields),
      runLevels: toRunLevels(grouped),
      runs: grouped,
    };
  }, [fields, grouping]);
  // Read here, not in a memo callback, which would add a frame to every stack beneath.
  const names = listGroupChipNames({
    fields,
    isDefaultGrouping,
    layout,
    runs,
    state,
  });

  // 💪 Handlers
  const { applyValues, rowValues } = createGroupHandlers({
    fields,
    grouping,
    isDefaultGrouping,
    items,
    onGroupingChange,
  });

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  const hint = getGroupHint(layout);

  return (
    <QueryStripBase
      className={className}
      fold={fold}
      names={names}
      testId="group-strip"
      title={TITLE}
      trigger={
        <GroupBaseButton
          hint={hint}
          items={items}
          onValueChange={applyValues}
          value={rowValues}
        />
      }
    >
      <GroupFacetButtons
        defaultLevels={defaultLevels}
        fields={fields}
        isDefaultGrouping={isDefaultGrouping}
        items={items}
        layout={layout}
        onGroupingChange={onGroupingChange}
        runLevels={runLevels}
        runs={runs}
      />
      <PickedGroupChips layout={layout} />
    </QueryStripBase>
  );
}
