import { Layers } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  nameOf,
  setSlice,
  toFold,
  toListOptions,
  toNodes,
  toPickFacets,
} from "../../query-bar.utilities";

import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the group strip: the groups the results nest by, outermost first.
 */
export function GroupStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, onChange, value } = properties;

  // 🏗 Setup
  const levels = value.grouping?.levels ?? [];

  // 💪 Handlers
  const handleChange = (next: readonly string[]): void => {
    onChange(
      setSlice(
        value,
        "grouping",
        next.length === 0 ? undefined : { levels: next },
      ),
    );
  };

  const facets = toPickFacets(
    levels.map((slug) => ({
      name: nameOf(catalog.groups, slug),
      value: slug,
    })),
    handleChange,
  );

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, facet] of facets.entries()) {
    facets[index] = {
      ...facet,
      options: toListOptions(levels, index, handleChange),
    };
  }

  // 🎨 Markup
  return (
    <QueryStrip
      fold={toFold(properties, "group")}
      model={{
        facets,
        icon: Layers,
        menu: {
          items: toNodes(catalog.groups),
          multiple: true,
          onValueChange: handleChange,
          value: levels,
        },
        title: "Group",
      }}
    />
  );
}
