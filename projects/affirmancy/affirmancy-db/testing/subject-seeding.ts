import { DatabaseSeedingService } from "../src/modules/database/modules/database-seeding/database-seeding.service";
import { SubjectService } from "../src/modules/subject/subject.service";

import type { SubjectSeed } from "../src/modules/subject/subject.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

/** Gives a mocked `SubjectService` its real row lookups, so a missing link throws as it does in a seed. */
export function restoreRowLookups(
  subjectService: DeepMocked<SubjectService>,
): void {
  const real = new SubjectService(new DatabaseSeedingService());

  subjectService.linkedRow.mockImplementation((rows, name) =>
    real.linkedRow(rows, name),
  );
  subjectService.requireRow.mockImplementation((rows, name) =>
    real.requireRow(rows, name),
  );
}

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
