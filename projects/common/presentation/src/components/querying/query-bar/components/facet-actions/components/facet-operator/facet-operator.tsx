import { cn } from "cn";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../../../../../../ui/dropdown-menu";
import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useStripMenu } from "../../../../../query-strip/hooks/use-strip-menu/use-strip-menu";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";

import { useOperatorChoices } from "./hooks/use-operator-choices/use-operator-choices";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalogLimits } from "../../../../query-bar.types";
import type { AttributeIndex } from "../../../attribute-menu/attribute-menu.types";
import type { FacetPlace } from "../../facet-actions.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** A facet, its operator button, and what a choice tells. */
export interface FacetOperatorProperties extends FacetPlace {
  /** Added to the menu. */
  className?: string | undefined;
  index: AttributeIndex;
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
 * Renders a filter's operator, or a group facet's step, opening the list of those it can change to.
 */
export function FacetOperator(
  properties: Readonly<FacetOperatorProperties>,
): ReactNode {
  const { at, className, index, isSheet, limits, onChange, query, strip } =
    properties;
  const { trigger } = properties;

  // 🪝 Hooks
  const { isPickedRule } = useAttributeIndex();
  const { countFilterNodes } = useQueryCatalog();
  const { listChoices } = useOperatorChoices();
  const { listComparisons } = useValueComparisons();
  const menu = useStripMenu();

  // 🏗 Setup
  const choices = listChoices(index, query, {
    at,
    isPickedRule,
    listComparisons,
    strip,
  });
  const maximum = limits?.filterNodes ?? Infinity;
  const now = countFilterNodes(query.filtering?.rules ?? []);
  const over = new Set<string>();

  // A choice may not take the filter past the limit, unless it adds nothing.
  for (const { next, value } of choices) {
    const count = countFilterNodes(next.filtering?.rules ?? []);

    if (count > maximum && count > now) over.add(value);
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (choices.length < 2) return trigger;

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
          <DropdownMenuRadioGroup
            value={choices.find((choice) => choice.isHeld)?.value ?? ""}
          >
            {choices.map(({ label, next, value }) => (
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
