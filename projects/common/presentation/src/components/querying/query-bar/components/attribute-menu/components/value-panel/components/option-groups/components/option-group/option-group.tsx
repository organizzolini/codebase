import { cn } from "cn";
import { ChevronDown, ChevronRight } from "lucide-react";

import {
  countFilterNodes,
  toFilterLimitReason,
} from "../../../../../../../../query-bar.utilities";
import { indexAttributes } from "../../../../../attribute-index/attribute-index.utilities";
import { AttributeTree } from "../../../../../attribute-tree/attribute-tree";
import {
  findPicks,
  toggleOption,
  toOptionRows,
} from "../../option-groups.utilities";

import type {
  QueryCatalogLimits,
  QueryFilterRule,
  QueryState,
} from "../../../../../../../../query-bar.types";
import type {
  AttributeView,
  OptionGroup as Group,
} from "../../../../../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const HEADED =
  "flex min-h-11 items-center gap-2 px-2 text-start text-sm font-semibold";

/** Rows open nothing, and Left is the menu's own. */
const STAY = (): void => {
  // Nothing of the rows' own to do.
};

// 🔖 Type

/** One group, open or shut, and what writes its ticks. */
export interface OptionGroupProperties {
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  group: Group;
  isOpen: boolean;
  limits?: QueryCatalogLimits | undefined;
  onChange: (query: QueryState) => void;
  /** Opens or shuts it; none leaves its name no button. */
  onToggle?: (() => void) | undefined;
  query: QueryState;
}

// 🧩 Component

/**
 * Renders a group's name, with how many are picked, over its options as rows to tick.
 */
export function OptionGroup(
  properties: Readonly<OptionGroupProperties>,
): ReactNode {
  const { className = "border-t", either, group, isOpen } = properties;
  const { limits, onChange, onToggle, query } = properties;
  const { field, name } = group;

  // 🪝 Hooks

  // 🏗 Setup
  const rule = findPicks(query, { either, field });
  const picked = new Set(rule?.values);
  const maximum = limits?.filterNodes ?? Infinity;
  // Only a new filter takes room: more values in one take none.
  const probe: QueryFilterRule = {
    ...(either === undefined ? {} : { either }),
    field,
    operator: "IS",
    values: [],
  };
  const isFull =
    rule === undefined &&
    countFilterNodes([...(query.filtering?.rules ?? []), probe]) > maximum;
  // The options are no attributes, so the rows look nothing up.
  const view: AttributeView = {
    either,
    failed: new Set(),
    index: indexAttributes([]),
    limits,
    loading: new Set(),
    picked: new Set(),
    places: new Map(),
    query,
    strip: "filter",
  };
  const Chevron = isOpen ? ChevronDown : ChevronRight;
  const facts = (
    <>
      <span className="min-w-0 flex-1 break-words">{name}</span>
      {picked.size === 0 ? null : (
        <span className="text-muted-foreground shrink-0 text-xs font-normal">
          {picked.size} picked
        </span>
      )}
    </>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="option-group"
    >
      {onToggle === undefined ? (
        <div className={HEADED}>{facts}</div>
      ) : (
        <button
          aria-expanded={isOpen}
          className={cn(
            HEADED,
            "hover:bg-accent focus-visible:ring-ring w-full outline-none focus-visible:ring-2 focus-visible:ring-inset",
          )}
          onClick={() => {
            onToggle();
          }}
          type="button"
        >
          {facts}
          <Chevron
            aria-hidden="true"
            className="text-muted-foreground size-4 shrink-0"
          />
        </button>
      )}
      {isOpen ? (
        <AttributeTree
          actions={{
            onBack: STAY,
            onLost: STAY,
            onOpen: STAY,
            onTick: ({ attribute: { slug } }) => {
              onChange(toggleOption(query, { either, group, rule, slug }));
            },
          }}
          label={name}
          level={2}
          rows={toOptionRows(group, {
            blocked: isFull ? toFilterLimitReason(maximum) : undefined,
            picked,
          })}
          view={view}
        />
      ) : null}
    </div>
  );
}
