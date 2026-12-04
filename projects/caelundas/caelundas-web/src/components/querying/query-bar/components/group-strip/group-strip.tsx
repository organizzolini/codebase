import { ListTree } from "lucide-react";
import { use, useMemo } from "react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useStripLines } from "../../../../../hooks/use-strip-lines/use-strip-lines";
import { BUTTON_STRIP_CLASS_NAME } from "../../../../../hooks/use-strip-lines/use-strip-lines.constants";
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
  getRootGrouping,
} from "./components/event-group-model/event-group-fields.utilities";
import { isPickedRow } from "./components/group-strip-items/group-strip-items.utilities";
import { createGroupHandlers } from "./components/group-strip-replace/group-strip-replace.utilities";
import {
  listGroupChipNames,
  toGroupRuns,
  toRunLevels,
} from "./components/group-strip-runs/group-strip-runs.utilities";
import { TITLE } from "./group-strip.constants";
import { createGroupItems, getGroupHint } from "./group-strip.utilities";

import type { LayoutName } from "../../../../../hooks/use-layout-params/layout-names.types";
import type { EventFacet } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { StripFold } from "../query-strip-base/query-strip-base.types";
import type { EventGroupLevel } from "./components/event-group-model/event-groups.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The data's facets, the grouping shown, and the change handler.
 */
export interface GroupStripProperties {
  className?: string;
  facets: readonly EventFacet[];
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  grouping: readonly EventGroupLevel[];
  /** Whether the link names no grouping, so one "Tags" chip, which stays, stands for every root. */
  isDefaultGrouping?: boolean | undefined;
  layout: LayoutName;
  onGroupingChange: (grouping: EventGroupLevel[]) => void;
}

// 🧩 Component

/** Renders the Group button, opening a searchable list to group by, joined to one chip per level. */
export function GroupStrip(
  properties: Readonly<GroupStripProperties>,
): ReactNode {
  const {
    className,
    facets,
    fold,
    grouping: linked,
    isDefaultGrouping = false,
    layout,
    onGroupingChange,
  } = properties;

  // 🪝 Hooks
  const { reference } = useStripLines();
  const { state } = use(TableGroupsContext);
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const { defaultLevels, grouping } = useMemo(
    () => ({
      defaultLevels: [...getDefaultGrouping(fields).keys()],
      grouping: isDefaultGrouping ? getRootGrouping(fields) : linked,
    }),
    [fields, isDefaultGrouping, linked],
  );

  // 🏗 Setup
  const items = useMemo(() => createGroupItems(fields), [fields]);
  const { runLevels, runs } = useMemo(() => {
    const grouped = toGroupRuns(grouping);

    return { runLevels: toRunLevels(grouped), runs: grouped };
  }, [grouping]);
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
    <div
      className={className}
      data-testid="group-strip"
    >
      <ButtonGroup
        ref={reference}
        aria-label={TITLE}
        className={BUTTON_STRIP_CLASS_NAME}
        data-strip-buttons=""
        title={hint}
      >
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
              branchBoxes
              branchSplit
              multiple
              parentBoxes
            />
          </PopoverContent>
        </Popover>
        <QueryStripBase
          fold={fold}
          names={names}
          title={TITLE}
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
      </ButtonGroup>
    </div>
  );
}
