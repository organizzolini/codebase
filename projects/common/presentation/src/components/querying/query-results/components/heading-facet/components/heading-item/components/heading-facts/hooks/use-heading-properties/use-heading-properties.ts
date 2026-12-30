import { useFacetName } from "../../../../../../../../../query-bar/components/facet-actions/components/facet-name/hooks/use-facet-name/use-facet-name";
import { useQueryCatalog } from "../../../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useResultFormat } from "../../../../../../../../hooks/use-result-format/use-result-format";

import type { Attribute } from "../../../../../../../../../query-bar/components/attribute-menu/attribute-menu.types";
import type { QueryHeading } from "../../../../../../../../query-results.types";
import type {
  NamedProperty,
  UseHeadingPropertiesResult,
} from "./use-heading-properties.types";

// 🧩 Hook

/**
 * Words the properties of what a heading stands for.
 */
export function useHeadingProperties(): UseHeadingPropertiesResult {
  // 🪝 Hooks
  const { toTyped } = useFacetName();
  const { nameOf } = useQueryCatalog();
  const { formatValue } = useResultFormat();

  // 🏗 Setup

  // 💪 Handlers
  /** Each property with a value, in words by its value type. */
  const listProperties = (
    properties: QueryHeading["properties"],
    attributes: readonly Attribute[],
  ): NamedProperty[] => {
    const named: NamedProperty[] = [];

    // Loops rather than callbacks keep the call stacks shallow.
    for (const { slug, values } of properties ?? []) {
      if (values.join("").trim() === "") continue;

      const words: string[] = [];
      let valueType: Attribute["valueType"];

      for (const attribute of attributes) {
        if (attribute.slug === slug) ({ valueType } = attribute);
      }

      const isCategory = (valueType ?? "CATEGORY") === "CATEGORY";
      const isWritten = isCategory || valueType === "TEXT";

      for (const value of values) {
        if (isCategory) words.push(nameOf(attributes, value));
        else if (valueType === "NUMBER" && value !== "") {
          words.push(formatValue(Number(value)));
        } else words.push(value);
      }

      named.push({
        name: nameOf(attributes, slug),
        slug,
        // A name or text may look like a day, which `toTyped` would reword.
        text:
          isWritten && words.length === 1
            ? words.join("")
            : toTyped(words, null),
      });
    }

    return named;
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { listProperties };
}

// 🔏 Private Functions
