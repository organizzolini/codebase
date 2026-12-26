import { DatabaseSeedingService } from "../src/modules/database/modules/database-seeding/database-seeding.service";
import { SubjectService } from "../src/modules/subject/subject.service";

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
