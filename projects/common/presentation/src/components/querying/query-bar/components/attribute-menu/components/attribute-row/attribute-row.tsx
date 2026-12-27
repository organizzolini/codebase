import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import { useId } from "react";

import { QueryOptionBox } from "../../../../../query-menu-tree/components/query-option/components/query-option-box/query-option-box";

import { RowFacts } from "./components/row-facts/row-facts";

import type {
  AttributeRowModel,
  AttributeView,
} from "../../attribute-menu.types";
import type { KeyboardEvent, ReactNode, Ref as Reference } from "react";
import { useQueryCatalog } from "../../../../hooks/use-query-catalog/use-query-catalog";
import { useAttributeRows } from "./hooks/use-attribute-rows/use-attribute-rows";
import { useFilterToggle } from "../../hooks/use-filter-toggle/use-filter-toggle";
import { useLevelToggle } from "../../hooks/use-level-toggle/use-level-toggle";
import type { UseAttributeRowsResult } from "./hooks/use-attribute-rows/use-attribute-rows.types";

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
  const { box, isDisabled, path } = properties.row;
  const { either, index, limits, query, strip } = properties.view;

  // 🪝 Hooks
  const { countFilterNodes } = useQueryCatalog();
  const { toCaps, toOverReason, toReferences, toRowHandlers } =
    useAttributeRows();
  const { toggleFilter } = useFilterToggle();
  const { toggleLevel } = useLevelToggle();
  const baseId = useId();

  // 🏗 Setup
  // Tried here, in a component: any deeper would pass the depth limit.
  let { blocked } = properties.row;
  const { maximum, reach } = toCaps(limits, strip);

  if (
    blocked === undefined &&
    box !== undefined &&
    !isDisabled &&
    (maximum ?? reach) !== undefined
  ) {
    const next =
      strip === "filter"
        ? toggleFilter(index, query, { either, path })
        : toggleLevel(index, query, { path, strip });

    blocked = toOverReason({ index, maximum, query, reach, strip }, next, [
      countFilterNodes(next.filtering?.rules ?? []),
      countFilterNodes(query.filtering?.rules ?? []),
    ]);
  }

  const row = { ...properties.row, blocked };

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
  const isOff = isDisabled || blocked !== undefined;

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
      data-slug={attribute.slug}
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
      {toText(toReferences, row, baseId, tabIndex)}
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

/** A row's name and facts, path and note, why it is blocked and its link. */
function toText(
  toReferences: UseAttributeRowsResult["toReferences"],
  row: AttributeRowModel,
  baseId: string,
  tabIndex: number,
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
