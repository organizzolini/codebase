import { Input } from "../../../../../../ui/input";
import { countFilterNodes, setSlice } from "../../../../query-bar.utilities";
import { toFilterLimit } from "../../filter-strip.utilities";

import { useSearchText } from "./hooks/use-search-text/use-search-text";

import type {
  QueryBarStripProperties,
  QueryFilterRule,
} from "../../../../query-bar.types";
import type { ReactNode, SubmitEvent } from "react";

// 🔖 Type

/** The query, and the attribute the box searches. */
export interface SearchBoxProperties extends QueryBarStripProperties {
  field: string;
}

// 🧩 Component

/**
 * Renders the search box, which writes one `MATCHES` rule on its attribute.
 */
export function SearchBox(
  properties: Readonly<SearchBoxProperties>,
): ReactNode {
  const {
    catalog,
    className = "basis-full",
    field,
    onChange,
    value,
  } = properties;

  // 🪝 Hooks
  const rules = value.filtering?.rules ?? [];
  const index = findSearchRule(rules, field);
  const maximum = catalog.limits?.filterNodes ?? Number.POSITIVE_INFINITY;
  const { onSubmit, onType, text } = useSearchText({
    current: rules[index]?.values[0] ?? "",
    write: (typed) => {
      const next = toSearchRules(rules, index, { field, text: typed });
      const isBlank = typed.trim() === "";
      let written: string | undefined;

      // Emptying adds no part, so a full filter still allows it.
      if (next !== rules && (isBlank || countFilterNodes(next) <= maximum)) {
        written = isBlank ? "" : typed;
        onChange(
          setSlice(
            value,
            "filtering",
            next.length === 0 ? undefined : { rules: next },
          ),
        );
      }

      return written;
    },
  });

  // 🏗 Setup
  const typedRules = toSearchRules(rules, index, { field, text });
  const isOver = typedRules !== rules && countFilterNodes(typedRules) > maximum;
  const blocked =
    text.trim() !== "" && isOver
      ? toFilterLimit(maximum)(() => rules)?.reason
      : undefined;

  // 💪 Handlers
  const handleSubmit = (event: SubmitEvent): void => {
    event.preventDefault();
    onSubmit();
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="search-box"
    >
      <form
        onSubmit={handleSubmit}
        role="search"
      >
        <Input
          aria-label="Search"
          enterKeyHint="search"
          onChange={(event) => {
            onType(event.target.value);
          }}
          placeholder="Search"
          type="search"
          value={text}
        />
      </form>
      {blocked === undefined ? null : (
        <p
          className="text-muted-foreground text-sm"
          role="status"
        >
          {blocked}
        </p>
      )}
    </div>
  );
}

// 🔏 Private Functions

/** Where the rule the box edits is: the first that matches the attribute. */
function findSearchRule(
  rules: readonly QueryFilterRule[],
  field: string,
): number {
  return rules.findIndex(
    (rule) =>
      rule.field === field &&
      rule.operator === "MATCHES" &&
      rule.negated !== true,
  );
}

/** The rules after a search, or the same ones when it changes nothing. */
function toSearchRules(
  rules: readonly QueryFilterRule[],
  index: number,
  { field, text }: Readonly<{ field: string; text: string }>,
): readonly QueryFilterRule[] {
  const [first, ...others] = rules[index]?.values ?? [];
  const isBlank = text.trim() === "";

  if (index === -1 ? isBlank : text === first) return rules;

  const next = [...rules];

  next.splice(
    index === -1 ? rules.length : index,
    index === -1 ? 0 : 1,
    ...(isBlank
      ? []
      : [{ field, operator: "MATCHES" as const, values: [text, ...others] }]),
  );

  return next;
}
