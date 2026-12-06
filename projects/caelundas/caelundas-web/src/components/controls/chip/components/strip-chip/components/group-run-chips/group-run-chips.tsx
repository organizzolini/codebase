import { Tags } from "lucide-react";
import { Fragment, use } from "react";

import { TableGroupsContext } from "../../../../../../layouts/table/components/table-groups-provider/table-groups-provider.constants";
import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
} from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import { getRootGrouping } from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import {
  isPickedRow,
  toRowValues,
  toTaggedIds,
} from "../../../../../../querying/query-bar/components/group-strip/components/group-strip-items/group-strip-items.utilities";
import { replaceGroupRun } from "../../../../../../querying/query-bar/components/group-strip/components/group-strip-replace/group-strip-replace.utilities";
import {
  flattenGroupRuns,
  iconGroupRun,
  labelGroupRun,
  pathGroupRun,
} from "../../../../../../querying/query-bar/components/group-strip/components/group-strip-runs/group-strip-runs.utilities";
import { GROUP_PLACEHOLDER } from "../../../../../../querying/query-bar/components/group-strip/group-strip.constants";
import {
  getCollapseHandlers,
  toGroupValue,
} from "../../../../../../querying/query-bar/components/group-strip/group-strip.utilities";
import { createTagsMenu } from "../../../../../../querying/query-bar/components/query-strip-facet/query-strip-facet.utilities";
import { moveListItem } from "../../../chip-menu/chip-menu.utilities";
import { StripChip } from "../../strip-chip";

import { FIRST_CHIP_KEY } from "./group-run-chips.constants";

import type { LayoutName } from "../../../../../../../hooks/layout/use-layout-params/layout-names.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupRun } from "../../../../../../querying/query-bar/components/group-strip/group-strip.types";
import type { FacetMenu } from "../../../../../../querying/query-bar/components/query-strip-facet/query-strip-facet.types";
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
  layout: LayoutName;
  onGroupingChange: (grouping: EventGroupLevel[]) => void;
  /**
   * The levels of each run, in the runs' order.
   */
  runLevels: readonly (readonly number[])[];
  runs: readonly GroupRun[];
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
    layout,
    onGroupingChange,
    runLevels,
    runs,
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
        <StripChip
          key={FIRST_CHIP_KEY}
          icon={<Tags aria-hidden="true" />}
          label={DEFAULT_GROUP_LABEL}
          menu={toMenu([...grouping.keys()], defaultValue)}
          placeholder={GROUP_PLACEHOLDER}
          {...getCollapseHandlers(layout, tableGroups, defaultLevels)}
        />
      </Fragment>
    );
  }

  // 🎨 Markup
  return (
    <Fragment>
      {runs.map((run, index) => (
        <StripChip
          key={index === 0 ? FIRST_CHIP_KEY : run.field}
          icon={iconGroupRun(run, fields)}
          label={labelGroupRun(run, fields)}
          menu={toMenu(
            runLevels[index] ?? [],
            toRowValues(toGroupValue(run.levels, fields), fields),
          )}
          placeholder={GROUP_PLACEHOLDER}
          {...getCollapseHandlers(layout, tableGroups, runLevels[index] ?? [])}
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
