import { useQueryCatalog, useResultFormat } from "@codebase/presentation";

import { useFieldOrder } from "../../../../hooks/use-field-order/use-field-order";

import type { NumberRow } from "../../../../numbers-page.types";
import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumberFields component.
 */
export interface NumberFieldsProperties {
  /** The fields a slug is named by. */
  attributes: readonly QueryCatalogOption[];
  className?: string;
  fields: NumberRow["fields"];
  /** The selected fields, first to show. */
  order: readonly string[];
}

// 🧩 Component

/**
 * Renders a card's fields, each by its name, in the selection's order.
 */
export function NumberFields(
  properties: Readonly<NumberFieldsProperties>,
): ReactNode {
  const { attributes, className, fields, order } = properties;

  // 🪝 Hooks
  const { formatValue } = useResultFormat();
  const { nameOf } = useQueryCatalog();
  const { orderFields } = useFieldOrder();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="number-fields"
    >
      {orderFields(fields, order).map((field) => (
        <p key={field.slug}>
          <span className="text-muted-foreground">
            {nameOf(attributes, field.slug)}:{" "}
          </span>
          {formatValue(field.value)}
        </p>
      ))}
    </div>
  );
}
