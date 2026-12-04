import { Chip } from "../../chip";
import { getTagChipProperties } from "../../chip.utilities";

import { getTagColor } from "./calendar-tag-colors.utilities";

import type { CalendarEventTag } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * The tags to draw as pills.
 */
export interface TagChipsProperties {
  className?: string;
  tags?: readonly CalendarEventTag[];
}

// 🧩 Component

/**
 * Draws each tag as a pill tinted in its tree's color, with its path from the root as the title.
 */
export function TagChips(properties: Readonly<TagChipsProperties>): ReactNode {
  const { className, tags = [] } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  // A tag under two parents arrives once a path but is one pill.
  const pills: CalendarEventTag[] = [];
  const drawn = new Set<string>();

  for (const tag of tags) {
    if (!drawn.has(tag.id)) {
      drawn.add(tag.id);
      pills.push(tag);
    }
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="tag-chips"
    >
      <ul
        aria-label="Tags"
        className="flex flex-wrap gap-1"
      >
        {pills.map((tag) => (
          <li
            key={tag.id}
            className="rounded-full border px-1.5 text-[0.65rem] leading-4 whitespace-nowrap"
            data-path={tag.path}
            style={
              {
                background: `color-mix(in srgb, ${getTagColor(tag)} 18%, transparent)`,
                borderColor: `color-mix(in srgb, ${getTagColor(tag)} 55%, transparent)`,
              } satisfies CSSProperties
            }
          >
            <Chip {...getTagChipProperties(tag.id, tag.name)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
