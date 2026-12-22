import { ArrowUpDown } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { nameOf, setSlice, toNodes } from "../../query-bar.utilities";

import type {
  QueryBarStripProperties,
  QuerySortLevel,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the sort strip: what the results order by, most significant first, each with its direction.
 */
export function SortStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, onChange, value } = properties;

  // 🏗 Setup
  const levels = value.sorting?.levels ?? [];
  const options = [...(catalog.sorts ?? []), ...catalog.fields];

  // 💪 Handlers
  const handleLevels = (next: readonly QuerySortLevel[]): void => {
    onChange(
      setSlice(
        value,
        "sorting",
        next.length === 0 ? undefined : { levels: next },
      ),
    );
  };
  const handlePick = (slugs: readonly string[]): void => {
    handleLevels(
      slugs.map(
        (slug) =>
          levels.find((level) => level.slug === slug) ?? {
            direction: "ASCENDING",
            slug,
          },
      ),
    );
  };

  // 🎨 Markup
  return (
    <QueryStrip
      model={{
        facets: levels.map((level) => {
          const name = nameOf(options, level.slug);

          return {
            direction: level.direction,
            key: level.slug,
            label: name,
            onPress: () => {
              handleLevels(
                levels.map((entry) =>
                  entry === level
                    ? {
                        ...entry,
                        direction:
                          entry.direction === "ASCENDING"
                            ? "DESCENDING"
                            : "ASCENDING",
                      }
                    : entry,
                ),
              );
            },
            segments: [
              {
                key: "remove",
                label: "×",
                onPress: () => {
                  handleLevels(levels.filter((entry) => entry !== level));
                },
                title: `Remove ${name}`,
              },
            ],
          };
        }),
        icon: ArrowUpDown,
        menu: {
          items: toNodes(options),
          multiple: true,
          onValueChange: handlePick,
          value: levels.map((level) => level.slug),
        },
        title: "Sort",
      }}
    />
  );
}
