import { cn } from "cn";
import { useId } from "react";

import { COUNT_FORMAT } from "../../../../../../../../../query-pager/query-pager.constants";
import { useAttributeIndex } from "../../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** One value, and what ticks it. */
export interface SheetChipProperties {
  className?: string | undefined;
  icon?: ReactNode;
  onTick: () => void;
  row: AttributeRowModel;
}

// 🧩 Component

/**
 * Renders a value as a chip with its count, then its note, link and why it is blocked.
 */
export function SheetChip(
  properties: Readonly<SheetChipProperties>,
): ReactNode {
  const { className, icon, onTick, row } = properties;
  const { attribute, blocked, box, isDisabled } = row;
  const { count, name, note } = attribute;
  const isOff = isDisabled || blocked !== undefined;
  const isOn = box === "on";

  // 🪝 Hooks
  const { toReferences } = useAttributeIndex();
  const id = useId();

  // 🏗 Setup
  const reason = [note, blocked].filter(Boolean).join(". ");

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <span
      className={cn("flex max-w-full min-w-0 flex-col items-start", className)}
      data-testid="sheet-chip"
    >
      <button
        aria-checked={isOn}
        aria-describedby={id}
        aria-disabled={isOff || undefined}
        className={cn(
          "focus-visible:ring-ring flex min-h-11 max-w-full min-w-11 items-center gap-2 rounded-lg border px-3 py-1 text-left text-sm outline-none focus-visible:ring-2 aria-disabled:opacity-50",
          isOn && "bg-primary text-primary-foreground",
        )}
        onClick={() => {
          if (!isOff) onTick();
        }}
        role="checkbox"
        type="button"
      >
        {icon}
        <span className="min-w-0 break-words">{name}</span>{" "}
        {typeof count === "number" ? (
          <span className="shrink-0 text-xs tabular-nums opacity-70">
            {COUNT_FORMAT.format(count)}
          </span>
        ) : null}
      </button>
      <span
        className="text-muted-foreground max-w-60 text-xs break-words"
        id={id}
      >
        {reason}
      </span>
      {toReferences(attribute).map(({ href, label, spoken }) => (
        <a
          key={href}
          aria-label={spoken}
          className="text-primary flex min-h-11 items-center text-xs underline-offset-4 hover:underline"
          href={href}
          rel="noreferrer"
          target="_blank"
        >
          {label}
        </a>
      ))}
    </span>
  );
}
