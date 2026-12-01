import { Tags } from "lucide-react";
import { Fragment, use } from "react";

import { TableGroupsContext } from "../../../../calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.constants";
import {
  isPickedRow,
  toRowValues,
  toTaggedIds,
  toTagId,
} from "../../calendar-group-strip-items.utilities";
import { replaceGroupRun } from "../../calendar-group-strip-replace.utilities";
import {
  flattenGroupRuns,
  iconGroupRun,
  labelGroupRun,
  pathGroupRun,
} from "../../calendar-group-strip-runs.utilities";
import {
  getCollapseHandlers,
  toGroupValue,
} from "../../calendar-group-strip.utilities";
import { moveListItem } from "../chip-menu/chip-menu.utilities";
import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
} from "../event-group-model/event-group-fields.constants";
import { getRootGrouping } from "../event-group-model/event-group-fields.utilities";
import { createTagsMenu } from "../facet-chip-menu/facet-chip-menu.utilities";
import { GroupLevelChip } from "../group-level-chip/group-level-chip";

import { FIRST_CHIP_KEY } from "./group-run-chips.constants";

import type { CalendarViewName } from "../../../../calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { GroupRun } from "../../calendar-group-strip.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../event-group-model/event-groups.types";
import type { FacetMenu } from "../facet-chip-menu/facet-chip-menu.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The runs drawn as chips, their levels, and the change handler. */
export interface GroupRunChipsProperties {
  /**
   * The levels the one Tags chip stands for, when the link names no grouping.
   */
  defaultLevels: readonly number[];
  fields: readonly EventGroupField[];
  isDefaultGrouping: boolean;
  /**
   * The Group list's rows, whose tags each chip's menu lists.
   */
  items: readonly CascaderNode[];
  onGroupingChange: (grouping: EventGroupLevel[]) => void;
  /**
   * The levels of each run, in the runs' order.
   */
  runLevels: readonly (readonly number[])[];
  runs: readonly GroupRun[];
  view: CalendarViewName;
}

// 🧩 Component

/**
 * Renders the grouping as one chip per run, or as the one Tags chip when the link names none.
 */
export function GroupRunChips(
  properties: Readonly<GroupRunChipsProperties>,
): ReactNode {
  const {
    defaultLevels,
    fields,
    isDefaultGrouping,
    items,
    onGroupingChange,
    runLevels,
    runs,
    view,
  } = properties;

  // 🪝 Hooks
  const tableGroups = use(TableGroupsContext);

  // 🏗 Setup
  const grouping = flattenGroupRuns(runs);
  const defaultValue = getRootGrouping(fields).map((level) => level.field);
  // A chip's menu lists the whole tree, as the Group list does; the row picked replaces its facet.
  const toMenu = (
    indexes: readonly number[],
    value: readonly string[],
  ): FacetMenu =>
    createTagsMenu(items, {
      defaultExpanded: [ALL_TAGS_FIELD],
      onOnly: (picked) => {
        onGroupingChange(
          replaceGroupRun([toTagId(picked)], {
            fields,
            grouping,
            levels: indexes,
          }),
        );
      },
      onPick: (next) => {
        const picks = toTaggedIds(next, value).filter(
          (id) => !defaultValue.includes(id),
        );

        if (isDefaultGrouping && picks.length === 0) {
          return;
        }

        onGroupingChange(
          replaceGroupRun(
            isDefaultGrouping ? picks : toTaggedIds(next, value),
            {
              fields,
              grouping,
              levels: indexes,
            },
          ),
        );
      },
      selectable: isPickedRow,
      value,
    });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (isDefaultGrouping) {
    return (
      <Fragment>
        <GroupLevelChip
          key={FIRST_CHIP_KEY}
          icon={<Tags aria-hidden="true" />}
          label={DEFAULT_GROUP_LABEL}
          menu={toMenu([...grouping.keys()], defaultValue)}
          {...getCollapseHandlers(view, tableGroups, defaultLevels)}
        />
      </Fragment>
    );
  }

  // 🎨 Markup
  return (
    <Fragment>
      {runs.map((run, index) => (
        <GroupLevelChip
          key={index === 0 ? FIRST_CHIP_KEY : run.field}
          icon={iconGroupRun(run, fields)}
          label={labelGroupRun(run, fields)}
          menu={toMenu(
            runLevels[index] ?? [],
            toRowValues(toGroupValue(run.levels, fields), fields),
          )}
          {...getCollapseHandlers(view, tableGroups, runLevels[index] ?? [])}
          onMoveLeft={
            index === 0
              ? undefined
              : () => {
                  onGroupingChange(
                    flattenGroupRuns(moveListItem(runs, index, -1)),
                  );
                }
          }
          onMoveRight={
            index === runs.length - 1
              ? undefined
              : () => {
                  onGroupingChange(
                    flattenGroupRuns(moveListItem(runs, index, 1)),
                  );
                }
          }
          onOnly={
            runs.length === 1
              ? undefined
              : () => {
                  onGroupingChange(flattenGroupRuns([run]));
                }
          }
          onRemove={() => {
            onGroupingChange(
              flattenGroupRuns(runs.filter((_other, at) => at !== index)),
            );
          }}
          title={pathGroupRun(run, fields)}
        />
      ))}
    </Fragment>
  );
}
