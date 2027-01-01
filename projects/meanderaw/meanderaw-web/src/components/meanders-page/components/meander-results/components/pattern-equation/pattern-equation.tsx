import { useQuery } from "@tanstack/react-query";

import { Skeleton } from "@codebase/presentation";

import { EquationDocument } from "../../../../../../graphql/generated/operations";
import { queryApi } from "../../../../meanders-page.constants";

import { EquationTerm } from "./components/equation-term/equation-term";

import type { Attribute } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the PatternEquation component.
 */
export interface PatternEquationProperties {
  /** The slug of the attribute it defines. */
  attribute: string;
  /** What an attribute it names is looked up in, for its note. */
  attributes: readonly Attribute[];
  className?: string;
}

// 🧩 Component

/**
 * Renders the conditions a meander meets to hold a pattern, read once drawn.
 */
export function PatternEquation(
  properties: Readonly<PatternEquationProperties>,
): ReactNode {
  const {
    attribute,
    attributes,
    className = "flex flex-col gap-2 text-xs",
  } = properties;

  // 🪝 Hooks
  const { data, isError, isPending } = useQuery({
    queryFn: async ({ signal }) =>
      queryApi(EquationDocument, { attribute }, { signal }),
    queryKey: ["equations", attribute],
  });

  // 🏗 Setup
  const conditions = data?.equation;
  const notes = new Map(attributes.map(({ note, slug }) => [slug, note]));
  // An attribute with no equation is counted on the drawing by the CLI.
  const summary = isError
    ? "The equation could not be read."
    : conditions === null
      ? "Measured on the drawing itself."
      : "Equation: a meander is one when all of this holds.";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="pattern-equation"
    >
      <p
        className="text-muted-foreground"
        role={isError ? "alert" : undefined}
      >
        {summary}
      </p>
      {isPending ? <Skeleton className="h-6 w-full" /> : null}
      {conditions ? (
        <ul className="flex flex-wrap gap-1.5">
          {conditions.map(({ parts }) => (
            <li
              key={parts.map(({ text }) => text).join("")}
              className="rounded-md border border-(--line) px-2 py-1 tabular-nums"
            >
              {parts.map(({ attribute: slug, text }, index) => {
                const note = notes.get(slug ?? "");

                return note ? (
                  <EquationTerm
                    key={index}
                    name={text}
                    note={note}
                  />
                ) : (
                  text
                );
              })}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
