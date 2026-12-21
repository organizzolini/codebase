import { Link } from "@tanstack/react-router";

import { isStoredNumber } from "../../number-page.utilities";

import { ENDING_LABELS } from "./number-sequence.constants";

import type { NumberQuery } from "../../../../graphql/generated/operations";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumberSequence component.
 */
export interface NumberSequenceProperties {
  className?: string;
  sequence: NumberQuery["number"]["sequences"][number];
}

// 🧩 Component

/**
 * Renders one sequence: its terms in order, each stored term linked to its page, and how it ends.
 */
export function NumberSequence(
  properties: Readonly<NumberSequenceProperties>,
): ReactNode {
  const { className, sequence } = properties;
  const { ending, kind, terms } = sequence;

  // 🪝 Hooks

  // 🏗 Setup
  const lastIndex = terms.length - 1;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="number-sequence"
    >
      <h3 className="font-medium">{kind}</h3>
      <ol
        aria-label={`${kind} terms`}
        className="flex flex-wrap gap-1"
      >
        {terms.map((term, index) => (
          <li key={index}>
            {isStoredNumber(term) ? (
              <Link
                params={{ value: String(term) }}
                to="/numbers/$value"
              >
                {term}
              </Link>
            ) : (
              term
            )}
            {ending === "beyond-range" && index === lastIndex ? (
              <span className="text-destructive"> Beyond the stored range</span>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground text-sm">{ENDING_LABELS[ending]}</p>
    </div>
  );
}
