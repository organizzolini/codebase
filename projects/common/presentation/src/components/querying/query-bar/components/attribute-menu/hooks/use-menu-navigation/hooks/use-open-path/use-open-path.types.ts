import type { AttributeIndex } from "../../../../attribute-menu.types";
import type { Dispatch, SetStateAction } from "react";

// 🏷️ Types

/** What a menu lists, what it opens on, and the way there. */
export interface UseOpenPathOptions {
  index: AttributeIndex;
  opensOn: string | undefined;
  /** The path to an attribute, empty for one the menu lacks. */
  toPath: (slug: string | undefined) => readonly string[];
}

/** What is open, and what opens another. */
export interface UseOpenPathResult {
  /** The open root, then the open attribute. */
  open: readonly string[];
  setOpen: Dispatch<SetStateAction<readonly string[]>>;
}
