import { useState } from "react";

import {
  Badge,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  nameOf,
} from "@codebase/presentation";

import { formatValue } from "../../../../numbers-page.utilities";

import type { LevelQuery } from "../../../../../../graphql/generated/operations";
import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingItem component.
 */
export interface HeadingItemProperties {
  className?: string;
  /** The metrics a metric's slug is named by. */
  displays: readonly QueryCatalogOption[];
  heading: LevelQuery["level"]["headings"][number];
  /** Draws what the heading holds; asked only once it is open. */
  renderOpen: () => ReactNode;
}

// 🧩 Component

/**
 * Renders one heading, closed until pressed; only then does it draw what it holds.
 */
export function HeadingItem(
  properties: Readonly<HeadingItemProperties>,
): ReactNode {
  const { className, displays, heading, renderOpen } = properties;

  // 🪝 Hooks
  const [isOpen, setIsOpen] = useState(false);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="heading-item"
    >
      <Collapsible
        onOpenChange={setIsOpen}
        open={isOpen}
      >
        <CollapsibleTrigger className="flex w-full items-center gap-2 rounded-lg border bg-card p-2 text-left text-sm hover:bg-accent">
          <span className="font-medium">{heading.name}</span>
          <Badge variant="secondary">{heading.count}</Badge>
          {heading.metrics.map((metric) => (
            <Badge
              key={metric.slug}
              variant="outline"
            >
              {nameOf(displays, metric.slug)}: {formatValue(metric.value)}
            </Badge>
          ))}
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 ml-4">
          {isOpen ? renderOpen() : null}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
