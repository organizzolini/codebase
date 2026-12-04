import { useMemo } from "react";

import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";
import { PATH_SEPARATOR } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.constants";

import type {
  EventGroupField,
  EventGroupLevel,
  GroupNodeOption,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupParent,
  LevelContext,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseLevelDescribeResult } from "./use-level-describe.types";

// 🧩 Hook

/**
 * Describes and scopes the levels a grouping asks for.
 */
export function useLevelDescribe(): UseLevelDescribeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The name a level's "No …" group uses: its parent tag's.
     */
    const nameLevel = (
      field: EventGroupField | undefined,
      parent: GroupNodeOption | undefined,
      current: EventGroupLevel,
    ): string => {
      return current.field === ALL_TAGS_FIELD
        ? DEFAULT_GROUP_LABEL
        : (parent?.name ?? field?.label ?? current.field);
    };
    /**
     * The tag id of the only group a level splits.
     */
    const onlyLevel = (
      previous: EventGroupLevel | undefined,
      current: EventGroupLevel,
      parent: GroupNodeOption | undefined,
    ): string | undefined => {
      return previous?.field === current.field && parent !== undefined
        ? current.parent
        : undefined;
    };
    /**
     * How many names of a tag's path, from beneath the root.
     */
    const skipLevel = (
      parent: GroupNodeOption | undefined,
      current: EventGroupLevel,
    ): number => {
      return current.field === ALL_TAGS_FIELD
        ? (current.depth ?? 0) - 1
        : (parent?.depth ?? 0);
    };
    /**
     * What describes a level's groups: its field.
     */
    const describeLevel = (
      previous: EventGroupLevel | undefined,
      current: EventGroupLevel,
      fields: readonly EventGroupField[],
    ): LevelContext => {
      const field = fields.find((candidate) => candidate.id === current.field);
      const parent = field?.nodes.find((node) => node.id === current.parent);

      return {
        field: current.field,
        fieldLabel: nameLevel(field, parent, current),
        only: onlyLevel(previous, current, parent),
        scoped: current.field === ALL_TAGS_FIELD && current.depth !== undefined,
        skip: skipLevel(parent, current),
      };
    };
    /**
     * What a level over every root's tags reads of a parent.
     */
    const scopeLevel = (
      parent: GroupParent,
      context: LevelContext,
    ): null | { named: LevelContext; within: string | undefined } => {
      if (context.scoped !== true) {
        return { named: context, within: undefined };
      }

      if (parent.tagPath === null) {
        return null;
      }

      return {
        named:
          parent.label === undefined
            ? context
            : { ...context, fieldLabel: parent.label },
        within:
          parent.tagPath === undefined
            ? undefined
            : `${parent.tagPath}${PATH_SEPARATOR}`,
      };
    };

    return { describeLevel, scopeLevel };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
