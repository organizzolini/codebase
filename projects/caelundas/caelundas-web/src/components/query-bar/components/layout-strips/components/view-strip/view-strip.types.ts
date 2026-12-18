import type {
  EventGroupLevelInput,
  ViewFieldsFragment,
} from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { UrlSort } from "../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

// 🏷️ Types

/**
 * A view with its filter as the client's tree.
 */
export type ResolvedView = Omit<ViewFieldsFragment, "filter"> & {
  filter: EventFilterQuery;
};

/**
 * One thing the View list offers.
 */
export interface ViewChoice {
  description: string;
  /**
   * The lucide slug that leads the name.
   */
  icon: string;
  id: string;
  label: string;
}

/**
 * A view, written by tag names.
 */
export interface ViewDefinition {
  description: string;
  /**
   * The tags the view keeps, any of them; every event when empty.
   */
  filter: readonly ViewTagsReference[];
  /**
   * The levels the view groups by, outermost first.
   */
  group: readonly ViewLevelReference[];
  icon: string;
  id: string;
  name: string;
  /**
   * The tags, of any root, that no event the view keeps may carry; the view keeps all of them when absent.
   */
  omit?: readonly ViewTagsReference[];
  /**
   * The tag orders the view sorts by, first first.
   */
  sort: readonly ViewLevelReference[];
}

/**
 * A tag by name to group or sort by.
 */
export interface ViewLevelReference {
  /**
   * Whether the level picks the leaf tags beneath its paths in place of the paths' own tags.
   */
  leaves?: boolean;
  /**
   * The tag's names beneath its root, joined by " / "; the root's own tags when absent.
   */
  path?: string;
  /**
   * Tags of the root, by path, to group by one group each, in place of the children of one tag.
   */
  paths?: readonly string[];
  root: string;
}

/**
 * A view resolved against the data.
 */
export interface ViewMatch extends ViewSelection {
  description: string;
  icon: string;
  id: string;
  name: string;
}

/**
 * What a view writes to the link.
 */
export interface ViewSelection {
  filter: EventFilterQuery;
  group: EventGroupLevelInput[] | undefined;
  sort: undefined | UrlSort[];
}

/**
 * The tags of one root a view keeps.
 */
export interface ViewTagsReference {
  /**
   * Tags of the root, by path, left out of those kept.
   */
  except?: readonly string[];
  paths: readonly string[];
  root: string;
}
