import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
  SubjectService,
} from "@codebase/affirmancy-db";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { SubjectSelectionError } from "./subject-selection.constants";
import { SubjectSelectionService } from "./subject-selection.service";

import type { Subject } from "@codebase/affirmancy-db";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;

let database: DatabaseTestingModule;
let service: SubjectSelectionService;

/** The category and slug of each subject, as `category/slug`. */
function labels(subjects: readonly Subject[]): string[] {
  return subjects.map((subject) => `${subject.category.slug}/${subject.slug}`);
}

describe(SubjectSelectionService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      imports: [LoggerModule],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [SubjectSelectionService, SubjectService],
    });
    service = database.module.get(SubjectSelectionService);
    await database.dataSource.transaction(
      async (entityManager: EntityManager) => {
        const subjects = database.module.get(SubjectService);

        await subjects.seed(entityManager);
        // "Mercury" is both a planet and a metal: its slug is not unique across categories.
        await subjects.seedSubjects(entityManager, "astrology-planet", [
          { name: "Venus", order: 2, slug: "venus" },
          { name: "Mercury", order: 1, slug: "mercury" },
        ]);
        await subjects.seedSubjects(entityManager, "metal", [
          { name: "Mercury", order: 1, slug: "mercury" },
        ]);
        await subjects.seedSubjects(entityManager, "rune", [
          { name: "Fehu", order: 1, slug: "fehu" },
        ]);
      },
    );
  }, STARTUP_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  describe("select", () => {
    it("selects every subject of a category, ordered by their order", async () => {
      expect.hasAssertions();

      const subjects = await service.select({
        categorySlugs: ["astrology-planet"],
        subjectSlugs: [],
      });

      expect(labels(subjects)).toStrictEqual([
        "astrology-planet/mercury",
        "astrology-planet/venus",
      ]);
    });

    it("selects categories in the order given, then subjects by slug, without repeating one", async () => {
      expect.hasAssertions();

      const subjects = await service.select({
        categorySlugs: ["rune", "astrology-planet"],
        subjectSlugs: ["fehu", "astrology-planet/venus"],
      });

      expect(labels(subjects)).toStrictEqual([
        "rune/fehu",
        "astrology-planet/mercury",
        "astrology-planet/venus",
      ]);
    });

    it("selects a subject by a slug no other category uses", async () => {
      expect.hasAssertions();

      const subjects = await service.select({
        categorySlugs: [],
        subjectSlugs: ["venus"],
      });

      expect(labels(subjects)).toStrictEqual(["astrology-planet/venus"]);
    });

    it("selects a subject whose slug is ambiguous when the category qualifies it", async () => {
      expect.hasAssertions();

      const subjects = await service.select({
        categorySlugs: [],
        subjectSlugs: ["metal/mercury"],
      });

      expect(labels(subjects)).toStrictEqual(["metal/mercury"]);
    });

    it("refuses an ambiguous slug, naming the qualified choices", async () => {
      expect.hasAssertions();

      await expect(
        service.select({ categorySlugs: [], subjectSlugs: ["mercury"] }),
      ).rejects.toThrow(
        'The subject slug "mercury" matches more than one subject: astrology-planet/mercury, metal/mercury. Qualify it as <category>/<subject>.',
      );
    });

    it("refuses an unknown category, naming it and the known ones", async () => {
      expect.hasAssertions();

      await expect(
        service.select({ categorySlugs: ["nonsense"], subjectSlugs: [] }),
      ).rejects.toThrow(
        /^Unknown subject category "nonsense"\. Known categories: .*astrology-planet/u,
      );
    });

    it("refuses an unknown subject, naming it", async () => {
      expect.hasAssertions();

      await expect(
        service.select({ categorySlugs: [], subjectSlugs: ["nonsense"] }),
      ).rejects.toThrow('Unknown subject "nonsense"');
    });

    it("refuses a qualified slug whose category does not hold it", async () => {
      expect.hasAssertions();

      await expect(
        service.select({ categorySlugs: [], subjectSlugs: ["rune/venus"] }),
      ).rejects.toThrow('Unknown subject "rune/venus"');
    });

    it("refuses a category with no subjects instead of doing nothing", async () => {
      expect.hasAssertions();

      await expect(
        service.select({ categorySlugs: ["chakra"], subjectSlugs: [] }),
      ).rejects.toThrow('The subject category "chakra" has no subjects');
      await expect(
        service.select({
          categorySlugs: ["rune", "chakra"],
          subjectSlugs: [],
        }),
      ).rejects.toThrow(SubjectSelectionError);
    });

    it.each([
      "astrology-planet/venus/extra",
      "a/b/c",
      "astrology-planet/",
      "/venus",
      "//",
    ])(
      "refuses the malformed subject selector %j, naming it",
      async (selector) => {
        expect.hasAssertions();

        await expect(
          service.select({ categorySlugs: [], subjectSlugs: [selector] }),
        ).rejects.toThrow(`Malformed subject "${selector}"`);
      },
    );

    it("refuses a request that names no category and no subject", async () => {
      expect.hasAssertions();

      await expect(
        service.select({ categorySlugs: [], subjectSlugs: [] }),
      ).rejects.toThrow(
        "Choose the subjects with --category <slug> and/or --subject <slug>",
      );
    });
  });
});
