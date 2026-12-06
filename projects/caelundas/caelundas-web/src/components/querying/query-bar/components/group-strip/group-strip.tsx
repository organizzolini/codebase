import { ListTree } from "lucide-react";
import { use, useMemo } from "react";

import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useEventGroupFields } from "../../../../../hooks/group-strip/use-event-group-fields/use-event-group-fields";
import { useGroupStripItems } from "../../../../../hooks/group-strip/use-group-strip-items/use-group-strip-items";
import { useGroupStripReplace } from "../../../../../hooks/group-strip/use-group-strip-replace/use-group-strip-replace";
import { useGroupStripRuns } from "../../../../../hooks/group-strip/use-group-strip-runs/use-group-strip-runs";
import { useGroupStrip } from "../../../../../hooks/group-strip/use-group-strip/use-group-strip";
import { useGrouping } from "../../../../../hooks/params/use-query-parameters/hooks/use-grouping/use-grouping";
import { GroupRunChips } from "../../../../controls/chip/components/strip-chip/components/group-run-chips/group-run-chips";
import { PickedGroupChips } from "../../../../controls/chip/components/strip-chip/components/picked-group-chips/picked-group-chips";
import { QueryCascader } from "../../../../controls/query-cascader/query-cascader";
import { FACET_POPOVER_CLASS_NAME } from "../../../../controls/query-cascader/query-cascader.constants";
import { TableGroupsContext } from "../../../../layouts/table/components/table-groups-provider/table-groups-provider.constants";
import { QueryStripBase } from "../query-strip-base/query-strip-base";

import { ALL_TAGS_FIELD } from "./components/event-group-model/event-group-fields.constants";
import {
  createEventGroupFields,
  getDefaultGrouping,
  resolveEventGrouping,
} from "./components/event-group-model/event-group-fields.utilities";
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
    grouping: levels,
    handleGroupingChange: onGroupingChange,
    isDefault: isDefaultGrouping,
  } = useGrouping(facets, { effectiveFilter });
  const { getRootGrouping } = useEventGroupFields();
  const { isPickedRow } = useGroupStripItems();
  const { createGroupItems, getGroupHint } = useGroupStrip();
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
  const { items, runLevels, runs } = useMemo(() => {
    const grouped = toGroupRuns(grouping);

    return {
      items: createGroupItems(fields),
      runLevels: toRunLevels(grouped),
      runs: grouped,
    };
  }, [createGroupItems, fields, grouping, toGroupRuns, toRunLevels]);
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
        <Popover>
          <PopoverTrigger
            render={
              <Button
                size="sm"
                title={hint}
                variant="outline"
              >
                <ListTree aria-hidden="true" />
                {TITLE}
              </Button>
            }
          />
          <PopoverContent
            align="start"
            aria-label="Group by"
            className={FACET_POPOVER_CLASS_NAME}
          >
            <QueryCascader
              cascade={false}
              defaultExpanded={[ALL_TAGS_FIELD]}
              items={items}
              mode="tree"
              onValueChange={applyValues}
              placeholder="Group by..."
              selectable={isPickedRow}
              value={rowValues}
              verb="Group"
              branchBoxes
              branchTags
              multiple
              parentBoxes
            />
          </PopoverContent>
        </Popover>
      }
    >
      <GroupRunChips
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
