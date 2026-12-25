// 🏷️ Types

import type {
  ATTRIBUTE_KEYS,
  BOOLEAN_ATTRIBUTE_KEYS,
  LETTER_ATTRIBUTE_KEYS,
  NUMERIC_ATTRIBUTE_KEYS,
  STORED_BOOLEAN_KEYS,
} from "./attributes.constants";
import type {
  LetterOrientationName,
  LetterScript,
} from "./modules/submatrix-utilities/modules/letter-utilities/letter.types";
import type { CodeObject, Matrix } from "@codebase/meanderaw-core";

/** How an attribute is read: `submatrix`, `path`, `compound`, or `comparison`. */
export type AttributeCategory =
  | "comparison"
  | "compound"
  | "path"
  | "submatrix";

/** Shared per-meander input every evaluator reads, prepared once. */
export interface AttributeContext {
  readonly code: CodeObject;
  readonly columns: number;
  readonly matrix: Matrix;
  readonly rows: number;
}

/** An attribute's metadata, plus a pure computation of its value. */
export interface AttributeEvaluator<T extends AttributeValue = AttributeValue> {
  compute(context: AttributeContext): T;
  readonly metadata: AttributeMetadata<T>;
}

/** A provider of several evaluators, like one letter's orientations. */
export interface AttributeEvaluatorGroup<
  T extends AttributeValue = AttributeValue,
> {
  readonly evaluators: readonly AttributeEvaluator<T>[];
}

/** A field whose values are yes-or-no attributes. */
export type AttributeField = "comparison" | "pattern" | "trait";

/** The key of any registered attribute: see {@link ATTRIBUTE_KEYS}. */
export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number];

/** Keys an attribute yielding `T` may carry, derived from `T`. */
export type AttributeKeyOf<T extends AttributeValue> = T extends boolean
  ? BooleanAttributeKey
  : NumericAttributeKey;

/** The letter form a count is of, and which way it is turned. */
export interface AttributeLetter {
  /** The form's name, such as `Ain Final Arabic`. */
  readonly name: string;
  /** What the letter is and its shape. */
  readonly note: string;
  readonly script: LetterScript;
  /** The form's slug, such as `ain-final-arabic`. */
  readonly slug: string;
  readonly turning: LetterOrientationName;
}

/** An attribute's catalog entry. Only `submatrix` entries declare a window. */
export type AttributeMetadata<T extends AttributeValue = AttributeValue> =
  | (AttributeMetadataFields<T> & {
      readonly category: "submatrix";
      readonly submatrix: SubmatrixWindow;
    })
  | (AttributeMetadataFields<T> & {
      readonly category: Exclude<AttributeCategory, "submatrix">;
      readonly submatrix?: never;
    });

/** The {@link AttributeMetadata} fields every category shares. */
export interface AttributeMetadataFields<
  T extends AttributeValue = AttributeValue,
> {
  readonly description: string;
  /** The field a yes-or-no attribute is a value of. */
  readonly field?: AttributeField;
  readonly formula?: string;
  readonly key: AttributeKeyOf<T>;
  /** The letter form a letter count is filed under. */
  readonly letter?: AttributeLetter;
  /** A page that documents it. */
  readonly link?: string;
  readonly name: string;
  readonly valueType: AttributeValueType<T>;
}

/** A meander's numeric and boolean values, one per key. */
export type Attributes = NumericAttributeRecord &
  Readonly<Record<BooleanAttributeKey, boolean>>;

/** Every value an attribute may yield. */
export type AttributeValue = boolean | number;

/** A value's runtime type name, derived so metadata cannot drift. */
export type AttributeValueType<T extends AttributeValue> = T extends boolean
  ? "boolean"
  : "number";

/** The key of a boolean attribute, see {@link BOOLEAN_ATTRIBUTE_KEYS}. */
export type BooleanAttributeKey = (typeof BOOLEAN_ATTRIBUTE_KEYS)[number];

/** A discovered evaluator, with `compute` and `metadata` naming its key. */
export interface CandidateEvaluator {
  compute(context: AttributeContext): unknown;
  readonly metadata: {
    readonly key: string;
    readonly valueType: unknown;
  };
}

/** The key of a letter glyph count: see {@link LETTER_ATTRIBUTE_KEYS}. */
export type LetterAttributeKey = (typeof LETTER_ATTRIBUTE_KEYS)[number];

/** The key of a numeric attribute, see {@link NUMERIC_ATTRIBUTE_KEYS}. */
export type NumericAttributeKey = (typeof NUMERIC_ATTRIBUTE_KEYS)[number];

/** The numeric half of an {@link Attributes} record, letters included. */
export type NumericAttributeRecord = Readonly<
  Record<NumericAttributeKey, number>
>;

/** A meander's stored attributes, by key. */
export type StoredAttributes = Readonly<
  Partial<Record<NumericAttributeKey, number>> &
    Partial<Record<StoredBooleanKey, true>>
>;

/** A boolean key a stored row may hold `true` under. */
export type StoredBooleanKey = (typeof STORED_BOOLEAN_KEYS)[number];

/** The lattice-point window a `submatrix` attribute reads, sized to its glyph. */
export interface SubmatrixWindow {
  readonly columns: number;
  readonly rows: number;
  readonly variable?: true;
}
