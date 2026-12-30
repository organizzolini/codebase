import type { Attribute } from "../../../../../../../../../query-bar/components/attribute-menu/attribute-menu.types";
import type { QueryHeading } from "../../../../../../../../query-results.types";

// 🏷️ Types

/** A property a heading has a value of, in words. */
export interface NamedProperty {
  name: string;
  slug: string;
  text: string;
}

/** The lister of a heading's properties. */
export interface UseHeadingPropertiesResult {
  listProperties: (
    properties: QueryHeading["properties"],
    attributes: readonly Attribute[],
  ) => NamedProperty[];
}
