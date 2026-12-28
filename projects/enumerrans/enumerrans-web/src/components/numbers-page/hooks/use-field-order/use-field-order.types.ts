// 🏷️ Types

/** The order of a card's fields. */
export interface UseFieldOrderResult {
  /** Order fields. */
  orderFields: <TField extends { slug: string }>(
    fields: readonly TField[],
    slugs: readonly string[] | undefined,
  ) => readonly TField[];
}
