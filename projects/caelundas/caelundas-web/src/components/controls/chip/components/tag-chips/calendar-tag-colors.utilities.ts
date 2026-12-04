import { COLOR_PALETTE } from "../../../../calendar/events-calendar/components/calendar-color-schemes/calendar-color-schemes.constants";

import {
  PATH_SEPARATOR,
  TAG_ROOT_ORDER,
} from "./calendar-tag-colors.constants";

import type { EventTagFieldsFragment } from "../../../../../graphql/generated/operations";

// 🌎 Public Functions

/**
 * The color of a tag's tree: one per tag root, shared by every tag beneath it; an unknown root takes the next color.
 */
export function getTagColor(tag: EventTagFieldsFragment): string {
  const [root = ""] = tag.path.split(PATH_SEPARATOR);
  const position = TAG_ROOT_ORDER.indexOf(root);

  return String(
    COLOR_PALETTE[
      (position === -1 ? TAG_ROOT_ORDER.length + root.length : position) %
        COLOR_PALETTE.length
    ],
  );
}
