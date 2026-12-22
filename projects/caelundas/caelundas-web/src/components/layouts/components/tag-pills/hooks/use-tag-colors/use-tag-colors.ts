import { PATH_SEPARATOR } from "../../../../../calendar-frame/events-api.constants";
import { COLOR_PALETTE } from "../../../../hooks/use-group-colorings/calendar-color-schemes.constants";
import { TAG_ROOT_ORDER } from "../../calendar-tag-colors.constants";

import type { EventTagFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { UseTagColorsResult } from "./use-tag-colors.types";

// 🧩 Hook

/**
 * Gives the color of a tag's tree: one per tag root, shared by every tag beneath it; an unknown root takes the next color.
 */
export function useTagColors(): UseTagColorsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getTagColor };
}

// 🔏 Private Functions

/**
 * The color of a tag's tree, from its root.
 */
function getTagColor(tag: EventTagFieldsFragment): string {
  const [root = ""] = tag.path.split(PATH_SEPARATOR);
  const position = TAG_ROOT_ORDER.indexOf(root);

  return String(
    COLOR_PALETTE[
      (position === -1 ? TAG_ROOT_ORDER.length + root.length : position) %
        COLOR_PALETTE.length
    ],
  );
}
