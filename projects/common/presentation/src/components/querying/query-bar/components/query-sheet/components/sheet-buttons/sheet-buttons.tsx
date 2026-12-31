import { cn } from "cn";

import { Button } from "../../../../../../ui/button";

import type { QuerySheetRow } from "../../query-sheet.types";
import type { MouseEvent, ReactNode } from "react";

// 🔖 Type

/** The strips drawn, which is shown, and what a press tells. */
export interface SheetButtonsProperties {
  className?: string | undefined;
  /** The name of the tab shown, or of the button that opened the sheet. */
  current: string | undefined;
  /** Fits a phone's bar: an icon in place of its name, its count on the corner. */
  isFitted?: boolean | undefined;
  /** Tabs of an open sheet, else buttons that open it. */
  isTabs?: boolean | undefined;
  onPick: (row: QuerySheetRow, button: HTMLElement) => void;
  rows: readonly QuerySheetRow[];
}

// 🧩 Component

/**
 * Renders a button per strip, each with a count of what is picked.
 */
export function SheetButtons(
  properties: Readonly<SheetButtonsProperties>,
): ReactNode {
  const { className = "contents", current, isFitted, isTabs } = properties;
  const { onPick, rows } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="sheet-buttons"
    >
      {rows.map((row) => (
        <Button
          key={row.name}
          aria-expanded={isTabs ? undefined : current === row.name}
          aria-haspopup={isTabs ? undefined : "dialog"}
          aria-pressed={isTabs ? current === row.name : undefined}
          className={cn(
            "min-h-11 gap-1.5 px-2",
            (isFitted ?? isTabs) && "relative min-w-0 flex-1 px-0",
            // Four names fit the narrowest phones only without their icons.
            isTabs && "flex-auto max-[22.5rem]:[&_svg]:hidden",
            current === row.name && "bg-accent",
          )}
          onClick={(event: MouseEvent<HTMLButtonElement>) => {
            onPick(row, event.currentTarget);
          }}
          variant="ghost"
        >
          <ButtonContent
            isCornered={isFitted ?? isTabs}
            isFitted={isFitted}
            row={row}
          />
        </Button>
      ))}
    </div>
  );
}

// 🔏 Private Functions

/** A strip's icon, name and count. */
function ButtonContent({
  isCornered,
  isFitted,
  row: { count, icon: Icon, name },
}: Readonly<{
  /** Counts on the corner, where the width is short. */
  isCornered: boolean | undefined;
  isFitted: boolean | undefined;
  row: QuerySheetRow;
}>): ReactNode {
  return (
    <>
      {Icon ? (
        <Icon
          aria-hidden="true"
          className={isFitted ? "size-5" : undefined}
        />
      ) : null}
      <span className={isFitted && Icon ? "sr-only" : undefined}>{name}</span>
      {count === 0 ? null : (
        <span
          className={cn(
            "bg-primary text-primary-foreground min-w-5 rounded px-1 text-xs tabular-nums",
            isCornered &&
              "absolute -top-0.5 right-0 min-w-4 rounded-full text-[0.625rem]/4",
          )}
        >
          {count}
        </span>
      )}
    </>
  );
}
