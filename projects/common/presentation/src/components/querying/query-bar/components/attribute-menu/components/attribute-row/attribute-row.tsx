import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import { useId } from "react";

import { QueryOptionBox } from "../../../../../query-menu-tree/components/query-option/components/query-option-box/query-option-box";
import { useAttributeIndex } from "../attribute-index/hooks/use-attribute-index/use-attribute-index";

import { PickedCount } from "./components/picked-count/picked-count";
import { RowFacts } from "./components/row-facts/row-facts";
import { useAttributeRows } from "./hooks/use-attribute-rows/use-attribute-rows";
import { useBlockedRow } from "./hooks/use-blocked-row/use-blocked-row";

import type {
  AttributeRowModel,
  AttributeView,
} from "../../attribute-menu.types";
import type { UseAttributeIndexResult } from "../attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { KeyboardEvent, ReactNode, Ref as Reference } from "react";

// 🔖 Type

/** A row, its trial tick, and its tree item or another drawing. */
export type AttributeRowProperties = (
  | TreeItemProperties
  | {
      /** Draws the row, with why it is blocked, in place of a tree item. */
      children: (row: AttributeRowModel) => ReactNode;
      row: AttributeRowModel;
    }
) & { view: AttributeView };

/** Where a tree item sits, and what presses and ticks it. */
interface TreeItemProperties {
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
 * Renders a row, blocked when ticking it would pass a limit, as a tree item unless drawn another way.
 */
export function AttributeRow(
  properties: Readonly<AttributeRowProperties>,
): ReactNode {
  const { box, isDisabled } = properties.row;

  // 🪝 Hooks
  const { toReferences } = useAttributeIndex();
  const { toRowHandlers } = useAttributeRows();
  const { toBlockedRow } = useBlockedRow();
  const baseId = useId();

  // 🏗 Setup
  const row = toBlockedRow(properties.row, properties.view);

  // 🏁 Early Returns
  if ("children" in properties) return properties.children(row);

  const {
    className,
    end,
    highlighted,
    icon,
    id,
    itemReference,
    onFocus,
    onKeyDown,
    onOpen,
    onTick,
    tabIndex = -1,
  } = properties;
  const { attribute, isExpanded } = row;
  const opens = isExpanded !== undefined;
  const isOff = isDisabled || row.blocked !== undefined;

  // 💪 Handlers
  const { handleClick, handleKeyDown } = toRowHandlers({
    canTick: box !== undefined && !isOff,
    onKeyDown,
    onOpen: opens ? onOpen : undefined,
    onTick,
  });

  // ♻️ Lifecycle

  // 🎨 Markup
  return (
    <div
      ref={itemReference}
      aria-checked={box === "partial" ? "mixed" : box && box === "on"}
      aria-describedby={`${baseId}-about ${baseId}-facts ${baseId}-picked ${baseId}-blocked`}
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
      data-slug={attribute.slug}
      data-testid="attribute-row"
      id={id}
      onClick={handleClick}
      onFocus={onFocus}
      onKeyDown={handleKeyDown}
      role="treeitem"
      tabIndex={tabIndex}
    >
      {/* The icon over the box, whose column ticks at any height, for a finger. */}
      <span
        className={cn(
          "flex shrink-0 flex-col items-center justify-center gap-1 empty:hidden",
          box !== undefined && "-m-2 cursor-pointer self-stretch p-2",
        )}
        data-slot={box === undefined ? undefined : "attribute-box"}
      >
        {icon === undefined ? null : (
          <span
            aria-hidden="true"
            className="flex shrink-0 items-center [&_svg]:size-4"
          >
            {icon}
          </span>
        )}
        {box === undefined ? null : (
          <QueryOptionBox
            checked={box === "partial" ? "mixed" : box === "on"}
            disabled={isOff}
          />
        )}
      </span>
      {toText(row, { baseId, tabIndex }, toReferences)}
      {end ? (
        // Its button's own padding is the gap.
        <span
          className="-ms-2 shrink-0"
          data-slot="attribute-end"
        >
          {end}
        </span>
      ) : null}
      {opens ? (
        // Over the arrow, which leads to what is picked.
        <span className="flex shrink-0 flex-col items-end gap-1">
          <PickedCount
            beneath={row.beneath}
            id={`${baseId}-picked`}
          />
          <ChevronRight
            aria-hidden="true"
            className="text-muted-foreground size-4 shrink-0"
          />
        </span>
      ) : null}
    </div>
  );
}

// 🔏 Private Functions

/** A row's name and facts, path and note, why it is blocked and its link. */
function toText(
  row: AttributeRowModel,
  { baseId, tabIndex }: Readonly<{ baseId: string; tabIndex: number }>,
  toReferences: UseAttributeIndexResult["toReferences"],
): ReactNode {
  const { attribute, blocked, trail } = row;
  const { name, note } = attribute;

  return (
    <span className="flex min-w-0 flex-1 flex-col">
      {/* The facts share the name's line, which leaves the note its width. */}
      <span className="flex flex-wrap items-center gap-x-1">
        <span
          className="min-w-0 break-words"
          id={`${baseId}-name`}
        >
          {name}
        </span>
        <RowFacts
          className="ms-auto"
          id={`${baseId}-facts`}
          row={row}
        />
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
      {toReferences(attribute).map(({ href, label, spoken }) => (
        <a
          key={href}
          aria-label={spoken}
          className="text-primary w-fit text-xs underline-offset-4 hover:underline"
          href={href}
          rel="noreferrer"
          tabIndex={tabIndex}
          target="_blank"
        >
          {label}
        </a>
      ))}
    </span>
  );
}
