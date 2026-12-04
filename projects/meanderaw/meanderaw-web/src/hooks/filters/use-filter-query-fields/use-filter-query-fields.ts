import { useMemo } from "react";

import {
  DEFAULT_OPERATORS,
  REPEATS_FILTER_FIELD,
  ROWS_FILTER_FIELD,
} from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.constants";
import {
  BOOLEAN_FIELD_OPERATORS,
  NUMBER_FIELD_OPERATORS,
  REPEATS_FIELD_OPERATORS,
  TEXT_FIELD_OPERATORS,
  WHOLE_NUMBER_MESSAGE,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.constants";
import { useBranchNesting } from "../../cascader/use-branch-nesting/use-branch-nesting";
import { useCategoryTrails } from "../../cascader/use-category-trails/use-category-trails";
import {
  MAXIMUM_REPEATS,
  MINIMUM_REPEATS,
} from "../../use-gallery-search/use-gallery-search.constants";

import type { FilterField } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  GalleryFilterField,
  GalleryFilterValue,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";
import type { UseFilterQueryFieldsResult } from "./use-filter-query-fields.types";
import type {
  FilterOperator,
  FilterValidateContext,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the Filters fields the query editor offers.
 */
export function useFilterQueryFields(): UseFilterQueryFieldsResult {
  // 🪝 Hooks
  const { createTrails } = useCategoryTrails();

  const { nestBranches } = useBranchNesting();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The operators a field takes: repeats only equals; each other kind its own.
     */
    const operatorsOf = (field: FilterField): FilterOperator[] => {
      if (field.key === REPEATS_FILTER_FIELD.key) {
        return REPEATS_FIELD_OPERATORS;
      }

      if (field.type === "boolean") {
        return BOOLEAN_FIELD_OPERATORS;
      }

      return field.type === "text"
        ? TEXT_FIELD_OPERATORS
        : NUMBER_FIELD_OPERATORS;
    };
    /**
     * Refuses a repeats value that is no whole number from the least to the most.
     */
    const validateRepeats = (
      context: FilterValidateContext<GalleryFilterValue>,
    ): string | undefined => {
      return context.values.every(
        (value) =>
          typeof value === "number" &&
          Number.isInteger(value) &&
          value >= MINIMUM_REPEATS &&
          value <= MAXIMUM_REPEATS,
      )
        ? undefined
        : `Repeats run from ${String(MINIMUM_REPEATS)} to ${String(MAXIMUM_REPEATS)}.`;
    };
    /**
     * Refuses a fraction for a field that counts whole things.
     */
    const validateWholeNumbers = (
      context: FilterValidateContext<GalleryFilterValue>,
    ): string | undefined => {
      return context.values.every(
        (value) => typeof value !== "number" || Number.isSafeInteger(value),
      )
        ? undefined
        : WHOLE_NUMBER_MESSAGE;
    };
    /**
     * The leaf the Filters component draws for a field; rows and repeats cannot be picked.
     */
    const toQueryField = (field: FilterField): GalleryFilterField => {
      const isRequired =
        field.key === ROWS_FILTER_FIELD.key ||
        field.key === REPEATS_FILTER_FIELD.key;

      return {
        defaultOperator: DEFAULT_OPERATORS[field.type],
        description: field.description,
        id: field.key,
        label: field.label,
        operators: operatorsOf(field),
        type: field.type,
        ...(isRequired && { disabled: true }),
        ...(field.key === REPEATS_FILTER_FIELD.key && {
          validate: validateRepeats,
        }),
        ...(field.isInteger &&
          field.key !== REPEATS_FILTER_FIELD.key && {
            validate: validateWholeNumbers,
          }),
      };
    };
    /**
     * Builds the Filters fields: a branch per category, shape first, a large submatrix nested; rows and repeats lead the shape.
     */
    const createFilterQueryFields = (
      fields: readonly FilterField[],
    ): GalleryFilterField[] => {
      const all = [ROWS_FILTER_FIELD, REPEATS_FILTER_FIELD, ...fields];
      const trails = createTrails(all);

      return nestBranches<GalleryFilterField>(
        all.map((field) => ({
          leaf: toQueryField(field),
          trail: trails.get(field.key) ?? [field.category],
        })),
        ({ children, id, label }): GalleryFilterField => ({
          fields: children,
          id,
          label,
        }),
      );
    };

    return { createFilterQueryFields };
  }, [createTrails, nestBranches]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
