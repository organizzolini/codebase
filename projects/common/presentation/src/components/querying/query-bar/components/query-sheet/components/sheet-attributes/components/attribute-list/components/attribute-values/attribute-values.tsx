import { cn } from "cn";

import { Button } from "../../../../../../../../../../ui/button";
import { LOAD_FAILED_WORDS } from "../../../../../../../../query-bar.constants";
import { toRows } from "../../../../../../../attribute-menu/components/attribute-row/attribute-row.utilities";
import { listPaths } from "../../../../../../../attribute-menu/components/attribute-tree/attribute-tree.utilities";
import { LimitedRow } from "../../../../../../../attribute-menu/components/limited-row/limited-row";
import { ValuePanel } from "../../../../../../../attribute-menu/components/value-panel/value-panel";
import { TOUCH_SIZED } from "../../../../../../query-sheet.constants";
import { SheetChip } from "../sheet-chip/sheet-chip";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";
import type { SheetListing } from "../../../../../../query-sheet.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The open attribute's row, and what writes it. */
export interface AttributeValuesProperties extends Pick<
  SheetListing,
  "actions" | "onChange" | "onOpen" | "timeZone" | "toIcon" | "view"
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
  const { row, timeZone, toIcon, view } = properties;
  const { either, failed, index, limits, loading, query } = view;
  const { attribute, path } = row;
  const { slug } = attribute;
  const isTyped = index.inputs.has(slug);
  const values = isTyped ? [] : toRows(view, listPaths(view, path), []);
  const isLoading = loading.has(slug);
  const isFailed = failed.has(slug) && !isLoading;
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
      {isTyped ? (
        <ValuePanel
          attribute={attribute}
          className={cn("flex flex-col rounded-lg border", TOUCH_SIZED)}
          either={either}
          limits={limits}
          onChange={onChange}
          query={query}
          timeZone={timeZone}
        />
      ) : null}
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
            <LimitedRow
              key={value.attribute.slug}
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
            </LimitedRow>
          ))}
        </div>
      ) : null}
    </div>
  );
}
