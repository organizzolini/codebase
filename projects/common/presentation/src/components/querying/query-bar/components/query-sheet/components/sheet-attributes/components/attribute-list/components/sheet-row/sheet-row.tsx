import { cn } from "cn";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useId } from "react";

import { QueryOptionBox } from "../../../../../../../../../query-menu-tree/components/query-option/components/query-option-box/query-option-box";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const FOCUS_RING =
  "focus-visible:ring-ring rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-inset aria-disabled:opacity-50";
const BADGE =
  "bg-muted text-muted-foreground shrink-0 rounded px-1 text-xs tabular-nums";

// 🔖 Type

/** A root's heading, an attribute that opens, or one that is picked. */
export interface SheetRowProperties {
  className?: string | undefined;
  icon?: ReactNode;
  isOpen?: boolean | undefined;
  kind: "heading" | "open" | "pick";
  onOpen?: (() => void) | undefined;
  onTick: () => void;
  row: AttributeRowModel;
}

// 🧩 Component

/**
 * Renders a finger-tall row of the sheet: box, name, note, link, count, picks beneath, place and any reason it is blocked.
 */
export function SheetRow(properties: Readonly<SheetRowProperties>): ReactNode {
  const { className, icon, isOpen = false, kind, row } = properties;
  const { onOpen, onTick } = properties;
  const { attribute, blocked, box, isDisabled } = row;
  const { link, name } = attribute;
  const isOff = isDisabled || blocked !== undefined;
  const Chevron = isOpen ? ChevronUp : ChevronDown;

  // 🪝 Hooks
  const baseId = useId();

  // 🏗 Setup
  const tick = (): void => {
    if (!isOff) onTick();
  };
  const checked = box === "partial" ? "mixed" : box === "on";
  const drawnBox =
    box === undefined ? null : (
      <QueryOptionBox
        checked={checked}
        disabled={isOff}
      />
    );
  const text = toText(row, baseId, kind === "heading");
  const facts = toFacts(row, baseId);
  const described = `${baseId}-note ${baseId}-blocked ${baseId}-facts`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={cn("flex min-h-11 w-full min-w-0 items-stretch", className)}
      data-testid="sheet-row"
    >
      {kind === "pick" ? (
        <button
          aria-checked={checked}
          aria-describedby={described}
          aria-disabled={isOff || undefined}
          aria-labelledby={`${baseId}-name`}
          className={cn(
            FOCUS_RING,
            "flex min-h-11 min-w-0 flex-1 items-center gap-2 py-1 ps-3.5 pe-2 text-sm",
          )}
          data-target=""
          onClick={tick}
          role="checkbox"
          type="button"
        >
          {drawnBox}
          {icon}
          {text}
          {facts}
        </button>
      ) : (
        <>
          {drawnBox === null ? (
            <span className="w-11 shrink-0" />
          ) : (
            <button
              aria-checked={checked}
              aria-describedby={blocked && `${baseId}-blocked`}
              aria-disabled={isOff || undefined}
              aria-label={`All of ${name}`}
              className={cn(
                FOCUS_RING,
                "flex min-h-11 w-11 shrink-0 items-center justify-center",
              )}
              onClick={tick}
              role="checkbox"
              type="button"
            >
              {drawnBox}
            </button>
          )}
          {kind === "heading" ? (
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {icon}
              {text}
              {facts}
            </div>
          ) : (
            <button
              aria-describedby={described}
              aria-disabled={isDisabled || undefined}
              aria-expanded={isOpen}
              aria-label={`${name}, values`}
              className={cn(
                FOCUS_RING,
                "flex min-h-11 min-w-0 flex-1 items-center gap-2 px-1 py-1 text-sm",
              )}
              data-target=""
              onClick={isDisabled ? undefined : onOpen}
              type="button"
            >
              {icon}
              {text}
              {facts}
              <Chevron
                aria-hidden="true"
                className="text-muted-foreground size-4 shrink-0"
              />
            </button>
          )}
        </>
      )}
      {link ? (
        <a
          aria-label={`Learn more about ${name}`}
          className={cn(
            FOCUS_RING,
            "text-primary flex min-h-11 shrink-0 items-center px-2 text-xs underline-offset-4 hover:underline",
          )}
          href={link}
          rel="noreferrer"
          target="_blank"
        >
          Learn more
        </a>
      ) : null}
    </div>
  );
}

// 🔏 Private Functions

/** A row's count, what is picked beneath and its place in the order. */
function toFacts(
  { attribute: { count }, beneath, place }: AttributeRowModel,
  baseId: string,
): ReactNode {
  return (
    <span
      className="flex shrink-0 items-center gap-1"
      id={`${baseId}-facts`}
    >
      {typeof count === "number" ? (
        <span className="text-muted-foreground text-xs tabular-nums">
          {count}
        </span>
      ) : null}
      {beneath === undefined ? null : <span className={BADGE}>{beneath}</span>}
      {place === undefined ? null : (
        <span className={BADGE}>
          <span className="sr-only">Place </span>
          {place}
        </span>
      )}
    </span>
  );
}

/** A row's name, a root's being the heading, then its note and why it is blocked. */
function toText(
  { attribute: { name, note }, blocked }: AttributeRowModel,
  baseId: string,
  isHeading: boolean,
): ReactNode {
  const Name = isHeading ? "h3" : "span";

  return (
    <div className="flex min-w-0 flex-1 flex-col text-left">
      <Name
        className="focus-visible:ring-ring rounded-sm break-words outline-none focus-visible:ring-2"
        data-target={isHeading ? "" : undefined}
        id={`${baseId}-name`}
        tabIndex={isHeading ? -1 : undefined}
      >
        {name}
      </Name>
      <span
        className="text-muted-foreground text-xs font-normal break-words"
        id={`${baseId}-note`}
      >
        {note}
      </span>
      {blocked === undefined ? null : (
        <span
          className="text-muted-foreground text-xs font-normal break-words"
          id={`${baseId}-blocked`}
        >
          {blocked}
        </span>
      )}
    </div>
  );
}
