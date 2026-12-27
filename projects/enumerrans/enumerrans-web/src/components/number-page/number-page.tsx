import { Link } from "@tanstack/react-router";

import {
  Badge,
  useQueryCatalog,
  useResultFormat,
} from "@codebase/presentation";

import { NumberLink } from "../number-link/number-link";
import { DEFAULT_LAYOUT } from "../numbers-page/numbers-page.constants";

import { NumberSequence } from "./components/number-sequence/number-sequence";

import type {
  NumberAttributesQuery,
  NumberQuery,
} from "../../graphql/generated/operations";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumberPage component.
 */
export interface NumberPageProperties {
  attributes: NumberAttributesQuery["attributes"]["attributes"];
  className?: string;
  page: NumberQuery["number"];
}

// 🧩 Component

/**
 * Renders one number: its fields in the API's order with their notes, its tags, divisors, sequences and partners.
 */
export function NumberPage(
  properties: Readonly<NumberPageProperties>,
): ReactNode {
  const { attributes, className, page } = properties;

  // 🪝 Hooks
  const { formatValue } = useResultFormat();
  const { nameOf } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="number-page"
    >
      <Link
        className="underline"
        search={{ display: [], layout: DEFAULT_LAYOUT }}
        to="/"
      >
        All numbers
      </Link>
      <section
        aria-label="Fields"
        className="flex flex-col gap-2"
      >
        <dl className="flex flex-col gap-3">
          {attributes.map((field) =>
            field.valueType === "NUMBER" ? (
              <div key={field.slug}>
                <dt className="font-medium">{field.name}</dt>
                <dd className="tabular-nums">
                  <span>
                    {formatValue(
                      page.fields.find((option) => option.slug === field.slug)
                        ?.value,
                    )}
                  </span>
                  {field.note === "" ? null : (
                    <p className="text-muted-foreground text-sm">
                      {field.note}
                    </p>
                  )}
                </dd>
              </div>
            ) : null,
          )}
        </dl>
      </section>
      <section
        aria-label="Tags"
        className="flex flex-col gap-2"
      >
        <ul className="flex flex-wrap gap-1">
          {page.tags.map((tag) => (
            <li key={tag}>
              <Badge variant="secondary">{nameOf(attributes, tag)}</Badge>
            </li>
          ))}
        </ul>
      </section>
      <section
        aria-label="Divisors"
        className="flex flex-col gap-2"
      >
        <h2 className="font-medium">Divisors</h2>
        <ul className="flex flex-wrap gap-1">
          {page.divisors.map((divisor) => (
            <li key={divisor}>
              <NumberLink value={divisor} />
            </li>
          ))}
        </ul>
      </section>
      <section
        aria-label="Sequences"
        className="flex flex-col gap-3"
      >
        <h2 className="font-medium">Sequences</h2>
        {page.sequences.map((sequence) => (
          <NumberSequence
            key={sequence.kind}
            sequence={sequence}
          />
        ))}
      </section>
      <section
        aria-label="Partners"
        className="flex flex-col gap-2"
      >
        <h2 className="font-medium">Partners</h2>
        <ul className="flex flex-wrap gap-1">
          {page.partners.map((partner) => (
            <li key={partner}>
              <NumberLink value={partner} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
