import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../../../query-link/components/query-language/query-language.types";
import type {
  Attribute,
  AttributeRowModel,
  AttributeStep,
  AttributeView,
} from "../../../../../../attribute-menu.types";
import type { ReactNode } from "react";

// 🏷️ Types

/** Rows to tick: an attribute's values, or a step's ranges. */
export interface OptionGroupBinding {
  /** The attribute's or step's slug, which the filter names. */
  field: string;
  isOpen: boolean;
  name: string;
  onTick: (slug: string) => void;
  /** Opens or shuts it; a lone group always stays open. */
  onToggle: (() => void) | undefined;
  /** How many are ticked. */
  picked: number;
  rows: readonly AttributeRowModel[];
  /** The rules with one more range ticked, to count against the most. */
  rulesWithOneMore: readonly QueryFilterRule[];
  /** The icon a value's slug stands for. */
  toIcon?: ((attribute: Attribute) => ReactNode) | undefined;
  /** What values' rows are of; ranges are no attributes, so have none. */
  view?: AttributeView | undefined;
}

/** A step with ranges, in the order they are written. */
export interface OptionStep extends AttributeStep {
  buckets: NonNullable<AttributeStep["buckets"]>;
}

/** The attribute, the query, and what writes a tick. */
export interface UseOptionGroupsProperties {
  attribute: Attribute;
  /** The filter edited; none edits those that must all match. */
  either: string | undefined;
  onChange: (query: QueryState) => void;
  query: QueryState;
  /** The rows of the attribute's own values, and what ticks one. */
  values: Pick<OptionGroupBinding, "onTick" | "rows" | "toIcon" | "view">;
}

/** What each group draws and does. */
export interface UseOptionGroupsResult {
  groups: readonly OptionGroupBinding[];
}
