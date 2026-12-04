import { useMemo } from "react";

import { Button } from "@codebase/presentation";

import { useSelecting } from "../../../../../hooks/use-query-params/hooks/use-selecting/use-selecting";
import { ChipMenu } from "../../../../controls/chip/components/chip-menu/chip-menu";
import { moveListItem } from "../../../../controls/chip/components/chip-menu/chip-menu.utilities";
import {
  DEFAULT_COLUMN_IDS,
  NO_COLUMNS,
} from "../../../../layouts/table/table.constants";
import { resolveColumns } from "../../../../layouts/table/table.utilities";
import { TagLead } from "../../../../tags/tag-lead/tag-lead";
import { createEventGroupFields } from "../group-strip/components/event-group-model/event-group-fields.utilities";

import { ColumnPicker } from "./components/column-picker/column-picker";
import { SelectStripFlow } from "./components/select-strip-flow/select-strip-flow";
import { TITLE } from "./select-strip.constants";
import { createColumnItems, toColumnIds } from "./select-strip.utilities";

import type { FacetFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/use-layout-params/layout-names.types";
import type { StripFold } from "../query-strip-base/query-strip-base.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Facets and layout; the columns shown are the link's. */
export interface SelectStripProperties {
  className?: string;
  facets?: readonly FacetFieldsFragment[] | undefined;
  /** How the strip folds; it does not when absent. */
  fold?: StripFold | undefined;
  layout: LayoutName;
}

// 🧩 Component

/** Renders the Select button, opening a searchable list of columns to show in the table, with one chip per column and its ellipsis menu. */
export function SelectStrip(
  properties: Readonly<SelectStripProperties>,
): ReactNode {
  const { className, facets = [], fold, layout } = properties;

  // 🪝 Hooks
  const { columns = NO_COLUMNS, handleColumnsChange } = useSelecting(facets);
  const fields = useMemo(() => createEventGroupFields(facets), [facets]);
  const items = useMemo(() => createColumnItems(fields), [fields]);

  // 🏗 Setup
  const ids = columns.length === 0 ? DEFAULT_COLUMN_IDS : columns;
  const shown = resolveColumns(ids, fields);
  const order = shown.map((entry) => entry.id);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout !== "table") {
    return null;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="select-strip"
    >
      <SelectStripFlow
        chips={shown.map((column, index) => ({
          content: (
            <>
              <Button
                className="bg-background dark:bg-input/30"
                size="sm"
                title={column.label}
                variant="outline"
              >
                <TagLead
                  icon={column.icon}
                  id={column.id}
                  label={column.label}
                />
                {column.name ?? column.label}
              </Button>
              <ChipMenu
                label={column.label}
                onMoveLeft={
                  index === 0
                    ? undefined
                    : () => {
                        handleColumnsChange(moveListItem(order, index, -1));
                      }
                }
                onMoveRight={
                  index === shown.length - 1
                    ? undefined
                    : () => {
                        handleColumnsChange(moveListItem(order, index, 1));
                      }
                }
                onOnly={
                  shown.length === 1
                    ? undefined
                    : () => {
                        handleColumnsChange(toColumnIds([column.id], ids));
                      }
                }
                onRemove={() => {
                  handleColumnsChange(
                    toColumnIds(
                      order.filter((_entry, at) => at !== index),
                      ids,
                    ),
                  );
                }}
              />
            </>
          ),
          id: column.id,
          name: column.name ?? column.label,
        }))}
        fold={fold}
        label={TITLE}
        trigger={
          <ColumnPicker
            ids={ids}
            items={items}
            onColumnsChange={handleColumnsChange}
          />
        }
      />
    </div>
  );
}
