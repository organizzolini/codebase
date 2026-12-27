import type { UseFieldOrderResult } from "./use-field-order.types";

// 🧩 Hook

/**
 * Orders a card's fields as selected.
 */
export function useFieldOrder(): UseFieldOrderResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { orderFields };
}

// 🔏 Private Functions

/** A card's fields, in the selection's order when there is one. */
function orderFields<TField extends { slug: string }>(
  fields: readonly TField[],
  slugs: readonly string[] | undefined,
): readonly TField[] {
  return slugs === undefined
    ? fields
    : fields.toSorted(
        (left, right) => slugs.indexOf(left.slug) - slugs.indexOf(right.slug),
      );
}
