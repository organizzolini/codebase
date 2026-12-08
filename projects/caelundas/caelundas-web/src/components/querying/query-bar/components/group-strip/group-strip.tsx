import { use, useMemo } from "react";

import { useEventGroupFields } from "../../../../../hooks/group-strip/use-event-group-fields/use-event-group-fields";
import { useGroupStripReplace } from "../../../../../hooks/group-strip/use-group-strip-replace/use-group-strip-replace";
import { useGroupStripRuns } from "../../../../../hooks/group-strip/use-group-strip-runs/use-group-strip-runs";
import { useGroupStrip } from "../../../../../hooks/group-strip/use-group-strip/use-group-strip";
import { useFacetTree } from "../../../../../hooks/query/use-facet-tree/use-facet-tree";
import { useGroupQuery } from "../../../../../hooks/query/use-group-query/use-group-query";
import { PickedGroupChips } from "../../../../controls/chip/components/strip-chip/components/picked-group-chips/picked-group-chips";
import { TableGroupsContext } from "../../../../layouts/table/components/table-groups-provider/table-groups-provider.constants";
import { QueryStripBase } from "../query-strip-base/query-strip-base";

import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "./components/event-group-model/event-group-fields.utilities";
import { GroupBaseButton } from "./components/group-base-button/group-base-button";
import { GroupFacetButtons } from "./components/group-facet-buttons/group-facet-buttons";
import { TITLE } from "./group-strip.constants";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/layout/use-layout-parameters/layout-names.types";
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
    isDefault: isDefaultGrouping,
    onChange: onGroupingChange,
    value: levels,
  } = useGroupQuery(facets, { effectiveFilter });
  const { getRootGrouping } = useEventGroupFields();
  const { getGroupHint } = useGroupStrip();
  const { items } = useFacetTree({ capability: "group", facets });
  const { listGroupChipNames, toGroupRuns, toRunLevels } = useGroupStripRuns();
  const { createGroupHandlers } = useGroupStripReplace();
  const { defaultLevels, fields, grouping } = useMemo(() => {
    const all = createEventGroupFields(facets);

    return {
      defaultLevels: [...getDefaultGrouping(all).keys()],
      fields: all,
      grouping: isDefaultGrouping
        ? getRootGrouping(all)
        : resolveEventGrouping(levels, all),
    };
  }, [facets, getRootGrouping, isDefaultGrouping, levels]);

  // 🏗 Setup
  const { runLevels, runs } = useMemo(() => {
    const grouped = toGroupRuns(grouping);

    return { runLevels: toRunLevels(grouped), runs: grouped };
  }, [grouping, toGroupRuns, toRunLevels]);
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
