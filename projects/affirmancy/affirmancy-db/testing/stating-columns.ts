import type { SubjectSeed } from "../src/modules/subject/subject.types";

/**
 * A stand-in for `SubjectService.seedSubjects` that states every seed's
 * columns, as the real one does, so a missing link throws; it returns `rows`.
 */
export function statingColumns<Row>(
  rows: ReadonlyMap<string, Row> = new Map(),
): <Seed extends SubjectSeed>(
  entityManager: unknown,
  kind: { readonly columnsOf?: (seed: Seed) => unknown },
  seeds: readonly Seed[],
) => Promise<ReadonlyMap<string, Row>> {
  return async (_entityManager, { columnsOf }, seeds) => {
    for (const seed of seeds) {
      columnsOf?.(seed);
    }

    return await Promise.resolve(rows);
  };
}
