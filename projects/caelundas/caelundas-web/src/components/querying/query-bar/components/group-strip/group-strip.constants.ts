import { ALL_TAGS_FIELD } from "./components/event-group-model/event-group-fields.constants";

// 🔐 Private Constants

// 🔑 Public Constants

export const TITLE = "Group";

/** What a group chip's tags menu search asks for. */
export const GROUP_PLACEHOLDER = "Group by...";

/** The Tag row, which picks the default. */
export const TAG_PARENT = {
  description: "Every tag root, in order.",
  keywords: ["tags"],
  label: "Tag",
  value: ALL_TAGS_FIELD,
};

/** Joins a shared tag's id to a row's path. */
export const SHARED_SEPARATOR = "@@";

/** The Group menu lists groupable tags, leaves too. */
export const GROUP_MENU = { flag: "isGroupable", leaves: true } as const;

/** What the strip says where it only colors. */
export const COLOR_HINT = "Colors events by the first group";
