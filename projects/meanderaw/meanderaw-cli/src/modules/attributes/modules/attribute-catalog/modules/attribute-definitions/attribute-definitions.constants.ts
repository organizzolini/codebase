import type {
  AttributeField,
  AttributeSection,
} from "../../../../attributes.types";
import type { AttributeFlags } from "./attribute-definitions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** A value: filtered and selected, never grouped or sorted by. */
export const VALUE_FLAGS: AttributeFlags = {
  isFilterable: true,
  isFilterRequired: false,
  isGroupable: false,
  isGroupDefault: false,
  isSelectable: true,
  isSelectedDefault: false,
  isSortable: false,
  isSortedDefault: false,
};

/** A field: grouped by too. */
export const FIELD_FLAGS: AttributeFlags = {
  ...VALUE_FLAGS,
  isGroupable: true,
};

/** A number field: sorted by too. */
export const NUMBER_FIELD_FLAGS: AttributeFlags = {
  ...FIELD_FLAGS,
  isSortable: true,
};

/** The two shape fields, in the order a result is sorted by. */
export const SHAPE_FIELDS = [
  {
    description: "The rows of a meander's drawing.",
    flags: {
      ...NUMBER_FIELD_FLAGS,
      isFilterRequired: true,
      isSelectedDefault: true,
      isSortedDefault: true,
    },
    key: "rows",
    name: "Rows",
  },
  {
    description: "The columns of a meander's drawing, as filed.",
    flags: {
      ...NUMBER_FIELD_FLAGS,
      isSelectedDefault: true,
      isSortedDefault: true,
    },
    key: "columns",
    name: "Columns",
  },
] as const;

/** The fields whose values are yes-or-no attributes. */
export const FLAG_FIELDS: readonly {
  readonly description: string;
  readonly flags: AttributeFlags;
  readonly name: string;
  readonly section: string;
  readonly slug: AttributeField;
}[] = [
  {
    description: "The named patterns a meander's drawing shows.",
    flags: { ...FIELD_FLAGS, isGroupDefault: true, isSelectedDefault: true },
    name: "Pattern",
    section: "Patterns",
    slug: "pattern",
  },
  {
    description: "The relations between a meander's measurements that hold.",
    flags: FIELD_FLAGS,
    name: "Comparison",
    section: "Comparisons",
    slug: "comparison",
  },
  {
    description: "The other yes-or-no attributes a meander holds.",
    flags: FIELD_FLAGS,
    name: "Trait",
    section: "Traits",
    slug: "trait",
  },
];

/** The heading of the shape fields. */
export const SHAPE_SECTION: AttributeSection = "Size";

/** A value's slug: its number's slug, then the value, `-` for its point. */
export const VALUE_SLUG_PATTERN = /^(?<number>.+?)-(?<value>\d+(?:-\d+)?)$/u;

/** What a decimal is multiplied by to round it to four places. */
export const DECIMAL_SCALE = 10_000;

/** Thrown for a key whose metadata gives it no field or section, so none goes missing unseen. */
export class UnplacedAttributeError extends Error {
  constructor(key: string) {
    super(`Attribute "${key}" has no field and no section`);
    this.name = "UnplacedAttributeError";
  }
}
