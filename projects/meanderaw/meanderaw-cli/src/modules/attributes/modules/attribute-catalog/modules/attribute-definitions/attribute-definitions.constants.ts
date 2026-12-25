import _ from "lodash";

import { LETTER_ATTRIBUTE_KEYS } from "../../../../attributes.constants";

import type { AttributeField } from "../../../../attributes.types";
import type {
  AttributeFlags,
  AttributeRoot,
} from "./attribute-definitions.types";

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

/** A root: a heading no strip offers. */
export const ROOT_FLAGS: AttributeFlags = {
  ...VALUE_FLAGS,
  isFilterable: false,
  isSelectable: false,
};

/** Every root in order, each with its attributes in order. */
export const ROOTS: readonly AttributeRoot[] = [
  {
    attributes: ["rows", "columns", "unit-columns"],
    name: "Size",
    note: "How many rows and columns a meander's drawing has.",
    slug: "size",
  },
  {
    attributes: [
      "ink-point-count",
      "dot-count",
      "density",
      "edge-count",
      "north-edge-count",
      "east-edge-count",
      "south-edge-count",
      "west-edge-count",
      "double-horizontal-edge-count",
      "double-vertical-edge-count",
      "longest-horizontal-run-length",
      "longest-vertical-run-length",
    ],
    name: "Lines",
    note: "How much ink a meander draws, which way its edges run and how long they run straight.",
    // `lines` is a pattern's slug.
    slug: "drawn-lines",
  },
  {
    attributes: [
      "corner-count",
      "north-east-corner-count",
      "south-east-corner-count",
      "south-west-corner-count",
      "north-west-corner-count",
      "inflection-count",
      "total-turn-count",
      "max-monotonic-turn-length",
      "tightest-turn-count",
    ],
    name: "Corners and turns",
    note: "Where a meander's lines turn, and how often.",
    slug: "corners-and-turns",
  },
  {
    attributes: [
      "fork-count",
      "north-fork-count",
      "east-fork-count",
      "south-fork-count",
      "west-fork-count",
      "cross-count",
      "free-end-count",
    ],
    name: "Junctions and ends",
    note: "Where a meander's lines fork, cross or stop.",
    slug: "junctions-and-ends",
  },
  {
    attributes: [
      "betti-number-0-count",
      "betti-number-1-count",
      "embedded-u-count",
      "horizontal-rectangle-count",
      "vertical-rectangle-count",
    ],
    name: "Pieces",
    note: "The separate pieces, loops and rectangles a meander's drawing holds.",
    slug: "pieces",
  },
  {
    attributes: [
      "top-border-touch-count",
      "bottom-border-touch-count",
      "tile-crossing-count",
      "tile-crossing-component-delta-count",
      "tile-crossing-cycle-count",
    ],
    name: "Repeating",
    note: "How a meander's drawing meets its borders and carries on into the next tile.",
    slug: "repeating",
  },
  {
    attributes: ["pattern", "comparison", "trait"],
    name: "Patterns",
    note: "The named patterns, comparisons and traits a meander shows.",
    slug: "patterns",
  },
  {
    attributes: LETTER_ATTRIBUTE_KEYS.toSorted().map((key) => _.kebabCase(key)),
    name: "Letters",
    note: "How many times each letter of several scripts is drawn in a meander.",
    slug: "letters",
  },
];

/** The two shape fields, in the order a result is sorted by. */
export const SHAPE_FIELDS = [
  {
    defaultValue: 4,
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
    defaultValue: null,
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
  readonly slug: AttributeField;
}[] = [
  {
    description: "The named patterns a meander's drawing shows.",
    flags: { ...FIELD_FLAGS, isGroupDefault: true, isSelectedDefault: true },
    name: "Pattern",
    slug: "pattern",
  },
  {
    description: "The relations between a meander's measurements that hold.",
    flags: FIELD_FLAGS,
    name: "Comparison",
    slug: "comparison",
  },
  {
    description: "The other yes-or-no attributes a meander holds.",
    flags: FIELD_FLAGS,
    name: "Trait",
    slug: "trait",
  },
];

/** A value's slug: its number's slug, then the value, `-` for its point. */
export const VALUE_SLUG_PATTERN = /^(?<number>.+?)-(?<value>\d+(?:-\d+)?)$/u;

/** What a decimal is multiplied by to round it to four places. */
export const DECIMAL_SCALE = 10_000;

/** Thrown for a flag with no field or an attribute under no root, so none goes missing unseen. */
export class UnplacedAttributeError extends Error {
  constructor(key: string) {
    super(`Attribute "${key}" has no field and no root`);
    this.name = "UnplacedAttributeError";
  }
}
