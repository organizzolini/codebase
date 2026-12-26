import { useState } from "react";

import { OptionGroup } from "./components/option-group/option-group";
import { findPicks } from "./option-groups.utilities";

import type {
  QueryCatalogLimits,
  QueryState,
} from "../../../../../../query-bar.types";
import type { OptionGroup as Group } from "../../../../attribute-menu.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The groups, the query, and what writes their ticks. */
export interface OptionGroupsProperties {
  className?: string | undefined;
  /** The filter edited; none edits those that must all match. */
  either?: string | undefined;
  groups: readonly Group[];
  limits?: QueryCatalogLimits | undefined;
  onChange: (query: QueryState) => void;
  query: QueryState;
}

// 🧩 Component

/**
 * Renders each group's options as rows to tick, under its name, which opens and shuts it where there are several.
 */
export function OptionGroups(
  properties: Readonly<OptionGroupsProperties>,
): ReactNode {
  const { className = "flex flex-col", either, groups } = properties;
  const { limits, onChange, query } = properties;

  // 🪝 Hooks
  // Those with picks start open, else the first.
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => {
    const picked = new Set<string>();

    for (const { field } of groups) {
      if (findPicks(query, { either, field })?.values.length) picked.add(field);
    }

    return picked.size > 0 ? picked : new Set([groups[0]?.field ?? ""]);
  });

  // 🏗 Setup

  // 💪 Handlers
  const toggle = (field: string): void => {
    const next = new Set(opened);

    if (!next.delete(field)) next.add(field);

    setOpened(next);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (groups.length === 0) return null;

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="option-groups"
    >
      {groups.map((group) => (
        <OptionGroup
          key={group.field}
          either={either}
          group={group}
          isOpen={groups.length === 1 || opened.has(group.field)}
          limits={limits}
          onChange={onChange}
          onToggle={
            groups.length === 1
              ? undefined
              : () => {
                  toggle(group.field);
                }
          }
          query={query}
        />
      ))}
    </div>
  );
}
