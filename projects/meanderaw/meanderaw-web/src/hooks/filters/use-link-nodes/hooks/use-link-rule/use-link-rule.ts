import { useMemo } from "react";

import { normalizeRule } from "../../../../../components/gallery/gallery-filters/components/filter-model/filter-limits.utilities";
import { OPERATORS_BY_TYPE } from "../../../../../components/gallery/gallery-filters/components/filter-model/filter-model.constants";
import { NUMBER_SCHEMAS } from "../../../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";

import type {
  FilterField,
  FilterOperator,
  FilterRule,
  FilterValue,
} from "../../../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type { GalleryFilterRule } from "../../../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";
import type { UseLinkRuleResult } from "./use-link-rule.types";

// 🧩 Hook

/**
 * Reads one rule as the link holds it.
 */
export function useLinkRule(): UseLinkRuleResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The operator a node names, if the field takes it.
     */
    const findOperator = (
      field: FilterField | undefined,
      operator: string,
    ): FilterOperator | undefined => {
      // A loop rather than a callback keeps the call stacks shallow.
      for (const candidate of OPERATORS_BY_TYPE[field?.type ?? "text"]) {
        if (candidate === operator) {
          return candidate;
        }
      }

      return undefined;
    };
    /**
     * Reads a number rule's value: a finite number, whole where the field counts, or a pair of them for a range.
     */
    const readNumbers = (
      node: GalleryFilterRule,
      field: FilterField,
    ): FilterValue | undefined => {
      const schemas = NUMBER_SCHEMAS[field.isInteger ? "whole" : "fractional"];
      const parsed = (
        node.operator === "between" ? schemas.range : schemas.single
      ).safeParse(node.value);

      return parsed.success ? parsed.data : undefined;
    };
    /**
     * Reads a flag or a text rule's value: a flag, or text with something in it.
     */
    const readOther = (
      node: GalleryFilterRule,
      field: FilterField,
    ): FilterValue | undefined => {
      const { value } = node;

      if (field.type === "boolean") {
        return typeof value === "boolean" ? value : undefined;
      }

      return typeof value === "string" && value.trim() !== ""
        ? value
        : undefined;
    };
    /**
     * Reads one rule as the link holds it, or none while it is unfinished, negated, or on a field the catalog lacks.
     */
    const toLinkRule = (
      node: GalleryFilterRule,
      fields: ReadonlyMap<string, FilterField>,
    ): FilterRule | undefined => {
      const key = node.path.at(-1) ?? "";
      const field = fields.get(key);
      const operator = findOperator(field, node.operator);

      if (
        field === undefined ||
        operator === undefined ||
        node.negated === true
      ) {
        return undefined;
      }

      const value =
        field.type === "number"
          ? readNumbers(node, field)
          : readOther(node, field);

      return value === undefined
        ? undefined
        : normalizeRule({ field: key, operator, value });
    };

    return { toLinkRule };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
