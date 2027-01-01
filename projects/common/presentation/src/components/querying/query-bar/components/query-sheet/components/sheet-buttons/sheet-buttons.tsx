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
  /** Tabs of an open sheet, else buttons that open it, an icon in place of each name. */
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
  const { className = "contents", current, isTabs } = properties;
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
            "relative min-h-11 min-w-0 gap-1.5 px-0",
            isTabs
              ? // Four names fit the narrowest phones only without their icons.
                "flex-auto max-[22.5rem]:[&_svg]:hidden"
              : // A phone's share its width; a wide screen's need not.
                "flex-1 md:min-w-11 md:flex-none md:px-2",
            current === row.name && "bg-accent",
          )}
          onClick={(event: MouseEvent<HTMLButtonElement>) => {
            onPick(row, event.currentTarget);
          }}
          variant="ghost"
        >
          <ButtonContent
            isTabs={isTabs}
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
  isTabs,
  row: { count, icon: Icon, name },
}: Readonly<{
  isTabs: boolean | undefined;
  row: QuerySheetRow;
}>): ReactNode {
  return (
    <>
      {Icon ? (
        <Icon
          aria-hidden="true"
          className={isTabs ? undefined : "size-5"}
        />
      ) : null}
      <span className={Icon && !isTabs ? "sr-only" : undefined}>{name}</span>
      {count === 0 ? null : (
        <span className="bg-primary text-primary-foreground absolute -top-0.5 right-0 min-w-4 rounded-full px-1 text-[0.625rem]/4 tabular-nums">
          {count}
        </span>
      )}
    </>
  );
}
