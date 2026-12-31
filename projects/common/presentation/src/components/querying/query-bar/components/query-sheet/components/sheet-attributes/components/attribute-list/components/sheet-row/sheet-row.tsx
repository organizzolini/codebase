import { cn } from "cn";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useId } from "react";

import { QueryOptionBox } from "../../../../../../../../../query-menu-tree/components/query-option/components/query-option-box/query-option-box";
import { useAttributeIndex } from "../../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { PickedCount } from "../../../../../../../attribute-menu/components/attribute-row/components/picked-count/picked-count";
import { RowFacts } from "../../../../../../../attribute-menu/components/attribute-row/components/row-facts/row-facts";

import type { AttributeRowModel } from "../../../../../../../attribute-menu/attribute-menu.types";
import type { UseAttributeIndexResult } from "../../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const FOCUS_RING =
  "focus-visible:ring-ring rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-inset aria-disabled:opacity-50";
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
  const { attribute, blocked, box, isDisabled, isOwnBox } = row;
  const { name } = attribute;
  const isOff = isDisabled || blocked !== undefined;
  const Chevron = isOpen ? ChevronUp : ChevronDown;

  // 🪝 Hooks
  const { toReferences } = useAttributeIndex();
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
  const picked = (
    <PickedCount
      beneath={row.beneath}
      id={`${baseId}-picked`}
    />
  );
  const described = `${baseId}-note ${baseId}-blocked ${baseId}-facts ${baseId}-picked`;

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
            "flex min-h-11 min-w-0 flex-1 items-center gap-2 py-1 pe-2 text-sm",
          )}
          data-target=""
          onClick={tick}
          role="checkbox"
          type="button"
        >
          {/* A heading's box column, so names line up. */}
          <span className="-me-2 flex w-11 shrink-0 justify-center">
            {drawnBox}
          </span>
          {icon}
          {text}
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
              aria-label={isOwnBox === true ? name : `All of ${name}`}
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
              {picked}
            </div>
          ) : (
            <button
              aria-describedby={described}
              aria-disabled={isDisabled || undefined}
              aria-expanded={isOpen}
              aria-label={`${name}, values`}
              className={cn(
                FOCUS_RING,
                "flex min-h-11 min-w-0 flex-1 items-center gap-2 py-1 pe-1 text-sm",
              )}
              data-target=""
              onClick={isDisabled ? undefined : onOpen}
              type="button"
            >
              {icon}
              {text}
            </button>
          )}
        </>
      )}
      {toReferences(attribute).map((reference): ReactNode => toLink(reference))}
      {kind === "open"
        ? toArrow(Chevron, picked, isDisabled ? undefined : onOpen)
        : null}
    </div>
  );
}

// 🔏 Private Functions

/** What is picked and its arrow, past any link; the name's button is what a key or reader presses. */
function toArrow(
  Chevron: typeof ChevronDown,
  picked: ReactNode,
  onOpen: (() => void) | undefined,
): ReactNode {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex min-w-8 shrink-0 items-center justify-end gap-2 px-2",
        onOpen && "cursor-pointer",
      )}
      data-testid="sheet-row-arrow"
      onClick={onOpen}
    >
      {picked}
      <Chevron className="text-muted-foreground size-4" />
    </span>
  );
}

/** One of the attribute's references. */
function toLink({
  href,
  label,
  spoken,
}: ReturnType<UseAttributeIndexResult["toReferences"]>[number]): ReactNode {
  return (
    <a
      key={href}
      aria-label={spoken}
      className={cn(
        FOCUS_RING,
        "text-primary flex min-h-11 shrink-0 items-center px-2 text-xs underline-offset-4 hover:underline",
      )}
      href={href}
      rel="noreferrer"
      target="_blank"
    >
      {label}
    </a>
  );
}

/** A row's name, a root's being the heading, its note, why it is blocked, then its facts. */
function toText(
  row: AttributeRowModel,
  baseId: string,
  isHeading: boolean,
): ReactNode {
  const { attribute, blocked } = row;
  const { name, note } = attribute;
  const Name = isHeading ? "h3" : "span";

  return (
    <>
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
      <RowFacts
        id={`${baseId}-facts`}
        row={row}
      />
    </>
  );
}
