import { SubjectService } from "../src/modules/subject/subject.service";

import type { SubjectSeed } from "../src/modules/subject/subject.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

const subjectService = new SubjectService();

/**
 * A stand-in for `SubjectService.seedSubjects` that states every seed's
 * columns, as the real one does, so a missing link throws; it returns `rows`.
 */
export function statingColumns<Row>(
  mockSubjectService?: DeepMocked<SubjectService>,
  rows: ReadonlyMap<string, Row> = new Map(),
): <Seed extends SubjectSeed>(
  entityManager: unknown,
  kind: { readonly columnsOf?: (seed: Seed) => unknown },
  seeds: readonly Seed[],
) => Promise<ReadonlyMap<string, Row>> {
  if (mockSubjectService !== undefined) {
    wireRowLookups(mockSubjectService);
  }

  return async (_entityManager, { columnsOf }, seeds) => {
    for (const seed of seeds) {
      columnsOf?.(seed);
    }

    return await Promise.resolve(rows);
  };
}

/** Delegates `linkedRow` and `requireRow` on a mocked `SubjectService` to the real lookups. */
export function wireRowLookups(
  mockSubjectService: DeepMocked<SubjectService>,
): void {
  mockSubjectService.linkedRow.mockImplementation((rows, name) =>
    subjectService.linkedRow(rows, name),
  );
  mockSubjectService.requireRow.mockImplementation((rows, name) =>
    subjectService.requireRow(rows, name),
  );
}
