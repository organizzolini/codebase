import { EllipsisVertical } from "lucide-react";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@codebase/presentation";

import { QueryFacetEllipsisOption } from "./components/query-facet-ellipsis-option/query-facet-ellipsis-option";
import { useQueryFacetEllipsis } from "./hooks/use-query-facet-ellipsis/use-query-facet-ellipsis";

import type { QueryFacetEllipsisCapabilities } from "./hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The facet's name, and what the facet can do. */
export interface QueryFacetEllipsisProperties extends QueryFacetEllipsisCapabilities {
  className?: string;
  /**
   * The facet's name, for the button's label.
   */
  label: string;
}

// 🧩 Component

/**
 * Renders the ellipsis button at a facet's right, opening a menu of what the facet can do.
 */
export function QueryFacetEllipsis(
  properties: Readonly<QueryFacetEllipsisProperties>,
): ReactNode {
  const { className = "contents", label, ...capabilities } = properties;

  // 🪝 Hooks
  const { options } = useQueryFacetEllipsis(capabilities);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-facet-part=""
      data-testid="query-facet-ellipsis"
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              aria-label={`${label} options`}
              className="w-5 px-0"
              size="sm"
              variant="outline"
            >
              <EllipsisVertical aria-hidden="true" />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          {options.map((option) => (
            <QueryFacetEllipsisOption
              key={option.key}
              option={option}
            />
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
