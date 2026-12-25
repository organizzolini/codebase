// 🏷️ Types

/** A constructor, abstract or not, whose instances are `Instance`. */
export type AbstractConstructor<Instance = object> = abstract new (
  ...arguments_: never[]
) => Instance;

/** The `note` column `Describable` adds; null passes when the column is optional. */
export interface DescribableColumns<Required extends boolean> {
  note: Required extends true ? string : null | string;
}

/** What `Describable` is configured with. */
export interface DescribableOptions<Required extends boolean> {
  /** Whether the column is not null; false by default. */
  readonly required?: Required;
}

/** The `emoji` column `Emotable` adds; null passes when the column is optional. */
export interface EmotableColumns<Required extends boolean> {
  emoji: Required extends true ? string : null | string;
}

/** What `Emotable` is configured with. */
export interface EmotableOptions<Required extends boolean> {
  /** The widest emoji sequence the column holds, in characters; 32 by default. */
  readonly length?: number;
  /** Whether the column is not null; false by default. */
  readonly required?: Required;
}

/** The instances a constructor builds, or never when it is not one. */
export type InstanceOf<Constructor extends AbstractConstructor> =
  Constructor extends abstract new (...arguments_: never[]) => infer Instance
    ? Instance
    : never;

/** What `Nameable` and `Sluggable` are configured with. */
export interface LengthOptions {
  /** The widest value the column holds, in characters; 128 by default. */
  readonly length?: number;
}

/** The `name` column `Nameable` adds. */
export interface NameableColumns {
  name: string;
}

/** The `slug` column `Sluggable` adds. */
export interface SluggableColumns {
  slug: string;
}

/** What `Sluggable` is configured with. */
export interface SluggableOptions extends LengthOptions {
  /** Whether the column has its own unique constraint; true by default. */
  readonly unique?: boolean;
}

/** The `rank` column `Sortable` adds. */
export interface SortableColumns {
  rank: number;
}

/** The `symbol` column `Symbolizable` adds; null passes. */
export interface SymbolizableColumns {
  symbol: null | string;
}
