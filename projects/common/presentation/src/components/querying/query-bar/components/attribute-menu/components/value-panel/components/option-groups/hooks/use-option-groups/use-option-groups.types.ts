import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeRowModel,
  AttributeStep,
} from "../../../../../../attribute-menu.types";

// 🏷️ Types

/** A step's ready-made ranges, ticked into one filter of the step. */
export interface OptionGroupBinding {
  /** The step's slug, which the filter names. */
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
}

/** What each group draws and does. */
export interface UseOptionGroupsResult {
  groups: readonly OptionGroupBinding[];
}
