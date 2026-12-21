import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DATABASE_ENTITIES } from "../database/data-source.constants";
import { DatabaseSeedingService } from "../database/modules/database-seeding/database-seeding.service";

import { Subject } from "./modules/subject/subject.entities";
import { SUBJECT_ENTITIES } from "./subject.constants";
import { SubjectService } from "./subject.service";

describe(SubjectService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SubjectService, {
      mocks: [DatabaseSeedingService],
    });

    expect(instance).toBeInstanceOf(SubjectService);
  });

  it("lists exactly the entities that extend the subject base", () => {
    const subjectEntities = DATABASE_ENTITIES.filter(
      (entity) => entity.prototype instanceof Subject,
    );

    expect(subjectEntities.map(({ name }) => name).toSorted()).toStrictEqual(
      SUBJECT_ENTITIES.map(({ name }) => name).toSorted(),
    );
  });
});
