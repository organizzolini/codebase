import { useMemo } from "react";

import { Button, ButtonGroupText } from "@codebase/presentation";

import { useFilterFieldChip } from "../../../../../hooks/controls/use-filter-field-chip/use-filter-field-chip";
import { useQueryStripFacet } from "../../../../../hooks/query-strip/use-query-strip-facet/use-query-strip-facet";
import { DERIVED_FIELD_IDS } from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { QueryStripFacet } from "../../../../querying/query-bar/components/query-strip-facet/query-strip-facet";
import { TAG_PARENT_VALUE } from "../../../query-cascader/components/filter-cascader/filter-cascader.constants";
import { CHIP_CLASS_NAME } from "../../chip.constants";

import type {
  EventFilterField,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A rule's field name, the fields to pick instead, and the write-back. */
export interface FilterFieldNameProperties {
  display: Readonly<{ pathLabel: ReactNode; pathText: string }>;
  field: EventFilterField;
  /**
   * The fields the menu offers.
   */
  offered: readonly EventFilterField[];
  onQueryChange: (query: EventFilterQuery) => void;
  query: EventFilterQuery;
  rule: EventFilterRule;
}

// 🧩 Component

/**
 * Renders a rule's field name as a button listing fields; the date range's name is plain.
 */
export function FilterFieldName(
  properties: Readonly<FilterFieldNameProperties>,
): ReactNode {
  const { display, field, offered, onQueryChange, query, rule } = properties;

  // 🪝 Hooks
  const { createFieldItems, moveRuleField } = useFilterFieldChip();
  const { createFacetMenu } = useQueryStripFacet();
  const choices = useMemo(
    () =>
      offered.filter((candidate) => candidate.id !== DERIVED_FIELD_IDS.date),
    [offered],
  );
  const items = useMemo(
    () => createFieldItems(choices),
    [choices, createFieldItems],
  );

  // 🏗 Setup
  const ids = new Set(choices.map((candidate) => candidate.id));
  const menu = createFacetMenu(items, {
    defaultExpanded: [TAG_PARENT_VALUE],
    onPick: (picked) => {
      const next = choices.find((candidate) => candidate.id === picked);

      if (next !== undefined) {
        onQueryChange(moveRuleField(query, rule.id, next));
      }
    },
    selectable: (node) => ids.has(node.value),
    value: [rule.path[0] ?? ""],
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (field.id === DERIVED_FIELD_IDS.date) {
    return (
      <ButtonGroupText
        className="cursor-default gap-1.5 bg-background dark:bg-input/30"
        title={display.pathText}
      >
        {field.icon}
        {display.pathLabel}
      </ButtonGroupText>
    );
  }

  // 🎨 Markup
  return (
    <QueryStripFacet
      label={display.pathText}
      menu={menu}
      placeholder="Filter by..."
      trigger={
        <Button
          className={`${CHIP_CLASS_NAME} gap-1.5`}
          size="sm"
          title={display.pathText}
          variant="outline"
        >
          {field.icon}
          {display.pathLabel}
        </Button>
      }
    />
  );
}
