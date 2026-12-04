import { Tags } from "lucide-react";
import { Fragment } from "react";

import { useGroupFields } from "../../../../../hooks/query/use-event-groups/hooks/use-group-fields/use-group-fields";
import { useFacetMenu } from "../../../../../hooks/query/use-group-strip/hooks/use-facet-menu/use-facet-menu";
import { useStripItems } from "../../../../../hooks/query/use-group-strip/hooks/use-strip-items/use-strip-items";
import { useStripReplace } from "../../../../../hooks/query/use-group-strip/hooks/use-strip-replace/use-strip-replace";
import { useStripRuns } from "../../../../../hooks/query/use-group-strip/hooks/use-strip-runs/use-strip-runs";
import { useGroupStrip } from "../../../../../hooks/query/use-group-strip/use-group-strip";
import { moveListItem } from "../chip-menu/chip-menu.utilities";
import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
} from "../event-group-model/event-group-fields.constants";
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
  const { replaceGroupRun } = useStripReplace();

  const { flattenGroupRuns, iconGroupRun, labelGroupRun, pathGroupRun } =
    useStripRuns();

  const { createTagsMenu } = useFacetMenu();

  const { getCollapseHandlers, toGroupValue } = useGroupStrip();

  const { isPickedRow, toRowValues, toTaggedIds } = useStripItems();

  const { getRootGrouping } = useGroupFields();

  // 🏗 Setup
  const grouping = flattenGroupRuns(runs);
  const defaultValue: string[] = [];

  for (const level of getRootGrouping(fields)) {
    defaultValue.push(level.field);
  }

  // A chip's menu lists the whole tree, as the Group list does; the row picked replaces its facet.
  const toMenu = (
    indexes: readonly number[],
    value: readonly string[],
  ): FacetMenu =>
    createTagsMenu(items, {
      defaultExpanded: [ALL_TAGS_FIELD],
      onPick: (next) => {
        const picks = toTaggedIds(next, value).filter(
          (id) => !defaultValue.includes(id),
        );

        if (isDefaultGrouping && picks.length === 0) {
          return;
        }

        const picked = isDefaultGrouping ? picks : toTaggedIds(next, value);

        onGroupingChange(
          replaceGroupRun(picked, { fields, grouping, levels: indexes }),
        );
      },
      selectable: isPickedRow,
      value,
    });

  // 💪 Handlers
  const regroup = (next: readonly GroupRun[]): void => {
    onGroupingChange(flattenGroupRuns(next));
  };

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
          {...getCollapseHandlers(view, defaultLevels)}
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
          {...getCollapseHandlers(view, runLevels[index] ?? [])}
          onMoveLeft={
            index === 0
              ? undefined
              : () => {
                  regroup(moveListItem(runs, index, -1));
                }
          }
          onMoveRight={
            index === runs.length - 1
              ? undefined
              : () => {
                  regroup(moveListItem(runs, index, 1));
                }
          }
          onOnly={
            runs.length === 1
              ? undefined
              : () => {
                  regroup([run]);
                }
          }
          onRemove={() => {
            regroup(runs.filter((_other, at) => at !== index));
          }}
          title={pathGroupRun(run, fields)}
        />
      ))}
    </Fragment>
  );
}
