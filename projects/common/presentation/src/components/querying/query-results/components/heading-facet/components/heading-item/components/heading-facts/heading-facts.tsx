import { Fragment } from "react";

import { Badge } from "../../../../../../../../ui/badge";
import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useResultFormat } from "../../../../../../hooks/use-result-format/use-result-format";

import { useHeadingProperties } from "./hooks/use-heading-properties/use-heading-properties";

import type { Attribute } from "../../../../../../../query-bar/components/attribute-menu/attribute-menu.types";
import type { QueryCatalogOption } from "../../../../../../../query-bar/query-bar.types";
import type {
  QueryHeading,
  QueryResultsShared,
} from "../../../../../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingFacts component.
 */
export interface HeadingFactsProperties {
  /** The attributes a property and its values are named by. */
  attributes: readonly Attribute[];
  /** How many headings this one is under. */
  depth: number;
  heading: QueryHeading;
  /** The metrics a metric's slug is named by. */
  metrics: readonly QueryCatalogOption[];
  /** Draws the properties in place of the default. */
  renderProperties: QueryResultsShared<never>["renderProperties"];
}

// 🧩 Component

/**
 * Renders what a heading stands for, then its metrics, as words in its button.
 */
export function HeadingFacts(
  properties: Readonly<HeadingFactsProperties>,
): ReactNode {
  const { attributes, depth, heading, metrics, renderProperties } = properties;

  // 🪝 Hooks
  const { listProperties } = useHeadingProperties();
  const { nameOf } = useQueryCatalog();
  const { formatMeasure } = useResultFormat();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  // The spaces keep the words apart in the button's name.
  return (
    <>
      {renderProperties === undefined ? (
        listProperties(heading.properties, attributes).map(
          ({ name, slug, text }) => (
            <Fragment key={slug}>
              <span>
                <span className="text-muted-foreground">{name}:</span> {text}
              </span>{" "}
            </Fragment>
          ),
        )
      ) : (
        <>{renderProperties(heading, depth)} </>
      )}
      {heading.metrics.map((metric) => (
        <Fragment key={metric.slug}>
          <Badge variant="outline">
            {nameOf(metrics, metric.slug)}: {formatMeasure(metric.value)}
          </Badge>{" "}
        </Fragment>
      ))}
    </>
  );
}
