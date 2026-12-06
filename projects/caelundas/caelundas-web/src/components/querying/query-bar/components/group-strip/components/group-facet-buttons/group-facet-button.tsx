import { StripChip } from "../../../../../../controls/chip/components/strip-chip/strip-chip";
import { GROUP_PLACEHOLDER } from "../../group-strip.constants";

import type { StripChipProperties } from "../../../../../../controls/chip/components/strip-chip/strip-chip";
import type { ReactNode } from "react";

// 🔖 Type

/** A group facet's label, menu and available actions. */
export type GroupFacetButtonProperties = Omit<
  StripChipProperties,
  "placeholder"
>;

// 🧩 Component

/** Renders a group facet with the shared strip control. */
export function GroupFacetButton(
  properties: Readonly<GroupFacetButtonProperties>,
): ReactNode {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <StripChip
      {...properties}
      placeholder={GROUP_PLACEHOLDER}
    />
  );
}
