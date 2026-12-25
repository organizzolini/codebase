import { cn } from "cn";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../../../../../../ui/dropdown-menu";
import { useStripMenu } from "../../../../../query-strip/hooks/use-strip-menu/use-strip-menu";
import { countFilterNodes } from "../../../../query-bar.utilities";
import { indexAttributes } from "../../../attribute-menu/components/attribute-index/attribute-index.utilities";

import { listComparisons } from "./facet-operator.utilities";

import type {
  QueryCatalogLimits,
  QueryState,
} from "../../../../query-bar.types";
import type { Attribute } from "../../../attribute-menu/attribute-menu.types";
import type { FacetPlace } from "../../facet-actions.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** A facet, its operator button, and what a choice tells. */
export interface FacetOperatorProperties extends FacetPlace {
  attributes: readonly Attribute[];
  /** Added to the menu. */
  className?: string | undefined;
  /** In a sheet, rows are tall enough for a finger. */
  isSheet?: boolean | undefined;
  limits?: QueryCatalogLimits | undefined;
  onChange: (query: QueryState) => void;
  /** With its view's own filters filled in. */
  query: QueryState;
  /** The button that says the operator, or the step. */
  trigger: ReactElement;
}

// 🧩 Component

/**
 * Renders a filter's operator, or a group level's step, opening the list of those it can change to.
 */
export function FacetOperator(
  properties: Readonly<FacetOperatorProperties>,
): ReactNode {
  const { at, attributes, className, isSheet, onChange, query, strip } =
    properties;
  const { limits, trigger } = properties;

  // 🪝 Hooks
  const menu = useStripMenu();

  // 🏗 Setup
  const index = indexAttributes(attributes);
  const comparisons = listComparisons(index, query, { at, strip });
  const held = comparisons.find((choice) => choice.isHeld)?.value ?? "";

  const maximum = limits?.filterNodes ?? Infinity;
  const now = countFilterNodes(query.filtering?.rules ?? []);
  const over = new Set<string>();

  // A choice may not take the filter past the limit, unless it adds nothing.
  for (const { next, value } of comparisons) {
    const count = countFilterNodes(next.filtering?.rules ?? []);

    if (count > maximum && count > now) over.add(value);
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (comparisons.length < 2) return trigger;

  // 🎨 Markup
  return (
    <div
      className="contents"
      data-testid="facet-operator"
    >
      <DropdownMenu
        onOpenChange={menu.onOpenChange}
        open={menu.open}
      >
        <DropdownMenuTrigger render={trigger} />
        <DropdownMenuContent className={cn("w-auto", className)}>
          <DropdownMenuRadioGroup value={held}>
            {comparisons.map(({ label, next, value }) => (
              <DropdownMenuRadioItem
                key={value}
                className={cn("pointer-coarse:min-h-11", isSheet && "min-h-11")}
                disabled={over.has(value)}
                onClick={() => {
                  if (next !== query) onChange(next);
                }}
                value={value}
                closeOnClick
              >
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
