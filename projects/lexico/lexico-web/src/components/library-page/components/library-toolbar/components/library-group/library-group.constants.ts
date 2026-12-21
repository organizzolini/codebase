import { LIBRARY_GROUP_OPTIONS } from "../../../../hooks/use-library-group/use-library-group.constants";

import type { LibraryOption } from "../../library-toolbar.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The groupable attributes as the checklist menu lists them. */
export const LIBRARY_GROUP_MENU_OPTIONS: readonly LibraryOption[] =
  LIBRARY_GROUP_OPTIONS.map(({ field, icon, label }) => ({
    icon,
    label,
    value: field,
  }));
