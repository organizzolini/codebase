import { cn } from "cn";
import { ChevronDown, ChevronRight } from "lucide-react";

import { useQueryCatalog } from "../../../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useAttributeIndex } from "../../../../../attribute-index/hooks/use-attribute-index/use-attribute-index";
import { PickedCount } from "../../../../../attribute-row/components/picked-count/picked-count";
import { AttributeTree } from "../../../../../attribute-tree/attribute-tree";

import type { QueryState } from "../../../../../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalogLimits } from "../../../../../../../../query-bar.types";
import type { AttributeView } from "../../../../../../attribute-menu.types";
import type { OptionGroupBinding } from "../../hooks/use-option-groups/use-option-groups.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

const HEADED =
  "flex min-h-11 items-center gap-2 px-2 text-start text-sm font-semibold";

/** Rows open nothing, and Left is the menu's own. */
const STAY = (): void => {
  // Nothing of the rows' own to do.
};

// 🔖 Type

/** One group, and the filter and query it is of. */
export interface OptionGroupProperties {
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  group: OptionGroupBinding;
  limits?: QueryCatalogLimits | undefined;
  query: QueryState;
}

// 🧩 Component

/**
 * Renders a group's name, with how many are picked, over its options as rows to tick.
 */
export function OptionGroup(
  properties: Readonly<OptionGroupProperties>,
): ReactNode {
  const { className = "border-t", either, group } = properties;
  const { limits, query } = properties;
  const { isOpen, name, onTick, onToggle, picked, rows, toIcon } = group;

  // 🪝 Hooks
  const { countFilterNodes, toFilterLimitReason } = useQueryCatalog();
  const { indexAttributes } = useAttributeIndex();

  // 🏗 Setup
  // Counted here, in a component: any deeper would pass the depth limit.
  const maximum = limits?.filterNodes ?? Infinity;
  const isFull = countFilterNodes(group.rulesWithOneMore) > maximum;
  // Ranges are no attributes, so their rows look nothing up.
  const view: AttributeView = group.view ?? {
    either,
    failed: new Set(),
    index: indexAttributes([]),
    limits: undefined,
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
      <PickedCount beneath={picked === 0 ? undefined : picked} />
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
              onTick(slug);
            },
          }}
          label={name}
          level={2}
          rows={rows.map((row) =>
            // A full filter can still lose a range.
            isFull && row.box === "off"
              ? { ...row, blocked: toFilterLimitReason(maximum) }
              : row,
          )}
          toIcon={toIcon}
          view={view}
        />
      ) : null}
    </div>
  );
}
