import { NumberLink } from "../../../number-link/number-link";
import { useStoredNumber } from "../../hooks/use-stored-number/use-stored-number";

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
  const { isStoredNumber } = useStoredNumber();

  // 🏗 Setup
  const entries = terms.map((term, index) => ({
    isLast: index === terms.length - 1,
    key: `${term}-${terms.slice(0, index).filter((earlier) => earlier === term).length}`,
    term,
  }));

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
        className="flex flex-wrap gap-1 tabular-nums"
      >
        {entries.map((entry) => (
          <li key={entry.key}>
            {isStoredNumber(entry.term) ? (
              <NumberLink value={entry.term} />
            ) : (
              entry.term
            )}
            {ending === "beyond-range" && entry.isLast ? (
              <span className="text-destructive"> Beyond the stored range</span>
            ) : null}
          </li>
        ))}
      </ol>
      <p className="text-muted-foreground text-sm">
        {ENDING_LABELS[ending] ?? ending}
      </p>
    </div>
  );
}
