import { cn } from "cn";
import { Fragment } from "react";

import { Button } from "../../../../../../../../../../ui/button";
import { QueryMenuHeading } from "../../../../../../../../../query-menu-tree/components/query-menu-heading/query-menu-heading";
import { LOAD_FAILED_WORDS } from "../../../../../../../../query-bar.constants";
import { AttributeRow } from "../../../../../../../attribute-menu/components/attribute-row/attribute-row";
import { useAttributeRows } from "../../../../../../../attribute-menu/components/attribute-row/hooks/use-attribute-rows/use-attribute-rows";
import { useAttributePaths } from "../../../../../../../attribute-menu/components/attribute-tree/hooks/use-attribute-paths/use-attribute-paths";
import { TOUCH_SIZED } from "../../../../../../query-sheet.constants";
import { SheetChip } from "../sheet-chip/sheet-chip";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";
import type { SheetListing } from "../../../../../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The open attribute's row, and what writes it. */
export interface AttributeValuesProperties extends Pick<
  SheetListing,
  "actions" | "onChange" | "onOpen" | "renderValuePanel" | "toIcon" | "view"
> {
  className?: string | undefined;
  row: AttributeRowModel;
}

// 🧩 Component

/**
 * Renders an open attribute's inputs or its values as chips, or why it has none.
 */
export function AttributeValues(
  properties: Readonly<AttributeValuesProperties>,
): ReactNode {
  const { actions, className = "mb-2", onChange, onOpen } = properties;
  const { renderValuePanel, row, toIcon, view } = properties;
  const { listPaths } = useAttributePaths();
  const { toRows } = useAttributeRows();
  const { either, failed, index, limits, loading, query, strip } = view;
  const { attribute, path } = row;
  const { slug } = attribute;
  // Only Filter types values, and waits for them to be read.
  const isFilter = strip === "filter";
  const isTyped = isFilter && index.inputs.has(slug);
  const values = isTyped ? [] : toRows(view, listPaths(view, path), []);
  const isLoading = isFilter && loading.has(slug);
  const isFailed = isFilter && failed.has(slug) && !isLoading;
  const isListed = !isTyped && !isFailed && !isLoading && values.length > 0;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="attribute-values"
    >
      {isTyped
        ? renderValuePanel({
            attribute,
            className: cn("flex flex-col rounded-lg border", TOUCH_SIZED),
            either,
            index,
            limits,
            onChange,
            query,
            toIcon,
          })
        : null}
      {isFailed ? (
        <Button
          className="min-h-11"
          onClick={(event) => {
            // The button goes as the values load, so their row takes the focus.
            event.currentTarget
              .closest("[data-path]")
              ?.querySelector<HTMLElement>("[data-target]")
              ?.focus();
            onOpen?.(slug);
          }}
          variant="outline"
        >
          {LOAD_FAILED_WORDS}
        </Button>
      ) : null}
      {!isTyped && !isFailed && !isListed ? (
        <p className="text-muted-foreground px-2 text-sm">
          {isLoading ? "Loading…" : "No values"}
        </p>
      ) : null}
      {isListed ? (
        <div
          aria-label={attribute.name}
          className="flex min-w-0 flex-wrap items-start gap-2 ps-11"
          data-testid="query-sheet-chips"
          role="group"
        >
          {values.map((value) => (
            <Fragment key={value.attribute.slug}>
              <QueryMenuHeading
                className="w-full pt-1"
                row={value}
              />
              <AttributeRow
                row={value}
                view={view}
              >
                {(limited) => (
                  <SheetChip
                    icon={toIcon?.(limited.attribute)}
                    onTick={() => {
                      actions.onTick(limited);
                    }}
                    row={limited}
                  />
                )}
              </AttributeRow>
            </Fragment>
          ))}
        </div>
      ) : null}
    </div>
  );
}
