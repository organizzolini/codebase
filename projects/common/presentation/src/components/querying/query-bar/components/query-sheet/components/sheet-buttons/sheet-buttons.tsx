import { cn } from "cn";

import { Button } from "../../../../../../ui/button";

import type { QueryBarIcons } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type { MouseEvent, ReactNode } from "react";

// 🔐 Private Constants

const NAMES: readonly (readonly [AttributeStrip, string])[] = [
  ["group", "Group"],
  ["filter", "Filter"],
  ["sort", "Sort"],
];

// 🔖 Type

/** The counts, which is shown, and what a press tells. */
export interface SheetButtonsProperties {
  className?: string | undefined;
  counts: Readonly<Record<AttributeStrip, number>>;
  /** The tab shown, or whose button opened the sheet. */
  current: string | undefined;
  /** Each strip's icon; none draws none. */
  icons?: QueryBarIcons | undefined;
  /** Tabs of an open sheet, else buttons that open it. */
  isTabs?: boolean | undefined;
  onPick: (strip: AttributeStrip, button: HTMLElement) => void;
  /** The strips drawn; all three without it. */
  strips?: readonly AttributeStrip[] | undefined;
}

// 🧩 Component

/**
 * Renders Group, Filter and Sort, each with a count of what is picked.
 */
export function SheetButtons(
  properties: Readonly<SheetButtonsProperties>,
): ReactNode {
  const { className = "contents", counts, current, isTabs } = properties;
  const { icons = {}, strips } = properties;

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
      {NAMES.filter(([strip]) => strips?.includes(strip) ?? true).map(
        ([strip, name]) => {
          const Icon = icons[strip];

          return (
            <Button
              key={strip}
              aria-expanded={isTabs ? undefined : current === strip}
              aria-haspopup={isTabs ? undefined : "dialog"}
              aria-pressed={isTabs ? current === strip : undefined}
              className={cn(
                "min-h-11 gap-1.5 px-2",
                current === strip && "bg-accent",
              )}
              onClick={(event: MouseEvent<HTMLButtonElement>) => {
                properties.onPick(strip, event.currentTarget);
              }}
              variant="ghost"
            >
              {Icon ? <Icon aria-hidden="true" /> : null}
              {name}
              {counts[strip] === 0 ? null : (
                <span className="bg-primary text-primary-foreground min-w-5 rounded px-1 text-xs tabular-nums">
                  {counts[strip]}
                </span>
              )}
            </Button>
          );
        },
      )}
    </div>
  );
}
