import { LibraryGroupField } from "../../../../graphql/generated/operations";
import {
  LIBRARY_ATTRIBUTE_ICONS,
  LIBRARY_ERA_OPTIONS,
} from "../../components/library-toolbar/library-toolbar.constants";

import type { LibraryAuthorRow } from "../../library-page.types";
import type { LibraryGroupOption } from "./use-library-group.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Each attribute authors can be grouped by, in menu order. */
export const LIBRARY_GROUP_OPTIONS: readonly LibraryGroupOption[] = [
  {
    field: LibraryGroupField.Era,
    icon: LIBRARY_ATTRIBUTE_ICONS.era,
    label: "Era",
  },
];

/** Each attribute by the string a menu reports for it. */
export const LIBRARY_GROUP_FIELDS = new Map<string, LibraryGroupField>(
  LIBRARY_GROUP_OPTIONS.map(({ field }) => [field, field]),
);

/** What an author with no era is headed under. */
export const LIBRARY_NO_ERA_LABEL = "No era";

/** Each option by its field. */
export const LIBRARY_GROUP_DETAILS = new Map<
  LibraryGroupField,
  LibraryGroupOption
>(LIBRARY_GROUP_OPTIONS.map((option) => [option.field, option]));

/** The value one attribute gives an author, as its heading reads. */
export const LIBRARY_GROUP_VALUES: Record<
  LibraryGroupField,
  (row: Readonly<LibraryAuthorRow>) => string
> = {
  [LibraryGroupField.Era]: (row) =>
    LIBRARY_ERA_OPTIONS.find(({ value }) => value === row.author.era)?.label ??
    LIBRARY_NO_ERA_LABEL,
};
