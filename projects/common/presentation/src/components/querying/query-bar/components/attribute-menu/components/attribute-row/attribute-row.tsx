import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import { useId } from "react";

import { QueryOptionBox } from "../../../../../query-menu-tree/components/query-option/components/query-option-box/query-option-box";

import { toRowHandlers } from "./attribute-row.utilities";

import type { AttributeRowModel } from "../../attribute-menu.types";
import type { KeyboardEvent, ReactNode, Ref as Reference } from "react";

// 🔐 Private Constants

const BADGE =
  "bg-muted text-muted-foreground rounded px-1 text-xs tabular-nums";

// 🔖 Type

/** One row, where it sits, and what presses and ticks it. */
export interface AttributeRowProperties {
  className?: string | undefined;
  /** Drawn at the row's end, such as a menu. */
  end?: ReactNode;
  highlighted?: boolean | undefined;
  icon?: ReactNode;
  id?: string | undefined;
  itemReference?: Reference<HTMLDivElement> | undefined;
  onFocus?: (() => void) | undefined;
  /** Keys other than Enter and Space, such as the arrows. */
  onKeyDown?: ((event: KeyboardEvent<HTMLDivElement>) => void) | undefined;
  /** A row that opens was pressed by its name, or with `byKey` by Enter. */
  onOpen: (byKey: boolean) => void;
  /** Its box was ticked, which a limit or missing values never let happen. */
  onTick: () => void;
  row: AttributeRowModel;
  tabIndex?: number | undefined;
}

// 🧩 Component

/**
 * Renders a tree item: its box, name, note, link, count, what is picked, its place, why it is blocked and whether it opens.
 */
export function AttributeRow(
  properties: Readonly<AttributeRowProperties>,
): ReactNode {
  const { className, end, highlighted, icon, id, onOpen, onTick, row } =
    properties;
  const { itemReference, onFocus, onKeyDown, tabIndex = -1 } = properties;
  const { attribute, blocked, box, isDisabled, isExpanded } = row;
  const { slug } = attribute;
  const opens = isExpanded !== undefined;

  // 🪝 Hooks
  const baseId = useId();

  // 🏗 Setup
  const isOff = isDisabled || blocked !== undefined;

  // 💪 Handlers
  const { handleClick, handleKeyDown } = toRowHandlers({
    canTick: box !== undefined && !isOff,
    onKeyDown,
    onOpen: opens ? onOpen : undefined,
    onTick,
  });

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={itemReference}
      aria-checked={box === "partial" ? "mixed" : box && box === "on"}
      aria-describedby={`${baseId}-about ${baseId}-facts ${baseId}-blocked`}
      aria-disabled={isDisabled || (!opens && isOff) || undefined}
      aria-expanded={isExpanded}
      aria-labelledby={`${baseId}-name`}
      aria-selected={undefined}
      className={cn(
        "hover:bg-accent focus-visible:ring-ring flex min-h-11 cursor-default items-center gap-2 rounded-sm px-2 py-1 text-sm outline-none select-none focus-visible:ring-2 focus-visible:ring-inset",
        isExpanded === true && "bg-accent",
        isDisabled && "opacity-50",
        highlighted && "bg-accent ring-ring ring-2 ring-inset",
        className,
      )}
      data-highlighted={highlighted || undefined}
      data-slug={slug}
      data-testid="attribute-row"
      id={id}
      onClick={handleClick}
      onFocus={onFocus}
      onKeyDown={handleKeyDown}
      role="treeitem"
      tabIndex={tabIndex}
    >
      {box === undefined ? null : (
        // The padding widens what a finger can hit.
        <span
          className="-m-2 flex shrink-0 cursor-pointer self-stretch p-2"
          data-slot="attribute-box"
        >
          <QueryOptionBox
            checked={box === "partial" ? "mixed" : box === "on"}
            className="self-center"
            disabled={isOff}
          />
        </span>
      )}
      {icon === undefined ? null : (
        <span
          aria-hidden="true"
          className="flex shrink-0 items-center [&_svg]:size-4"
        >
          {icon}
        </span>
      )}
      {toText(row, baseId, tabIndex)}
      {toFacts(row, `${baseId}-facts`)}
      {end ? <span data-slot="attribute-end">{end}</span> : null}
      {opens ? (
        <ChevronRight
          aria-hidden="true"
          className="text-muted-foreground size-4 shrink-0"
        />
      ) : null}
    </div>
  );
}

// 🔏 Private Functions

/** A row's count, what is picked beneath and its place in the order. */
function toFacts(
  { attribute, beneath, place }: AttributeRowModel,
  id: string,
): ReactNode {
  return (
    <span
      className="flex shrink-0 items-center gap-1"
      id={id}
    >
      {typeof attribute.count === "number" ? (
        <span className="text-muted-foreground text-xs tabular-nums">
          {attribute.count}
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

/** A row's name, its path and note, why it is blocked and its link. */
function toText(
  { attribute, blocked, trail }: AttributeRowModel,
  baseId: string,
  tabIndex: number,
): ReactNode {
  const { link, name, note } = attribute;

  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span
        className="break-words"
        id={`${baseId}-name`}
      >
        {name}
      </span>
      <span
        className="text-muted-foreground text-xs break-words"
        id={`${baseId}-about`}
      >
        {[trail, note].filter(Boolean).join(". ")}
      </span>
      {blocked === undefined ? null : (
        <span
          className="text-muted-foreground text-xs"
          id={`${baseId}-blocked`}
        >
          {blocked}
        </span>
      )}
      {link ? (
        <a
          aria-label={`Learn more about ${name}`}
          className="text-primary w-fit text-xs underline-offset-4 hover:underline"
          href={link}
          rel="noreferrer"
          tabIndex={tabIndex}
          target="_blank"
        >
          Learn more
        </a>
      ) : null}
    </span>
  );
}
