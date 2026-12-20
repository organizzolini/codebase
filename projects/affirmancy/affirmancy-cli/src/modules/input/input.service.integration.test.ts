import { ConfigModule } from "@nestjs/config";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  AstrologyPlanet,
  Color,
  DATABASE_ENTITIES,
  Metal,
  SubjectModule,
  SubjectService,
} from "@codebase/affirmancy-db";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { InputError } from "./input.constants";
import { InputService } from "./input.service";

import type { SelectedSubject } from "./input.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { EntityManager } from "typeorm";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;

let database: DatabaseTestingModule;
let service: InputService;

/** The type and slug of each subject, as `type/slug`. */
function labels(subjects: readonly SelectedSubject[]): string[] {
  return subjects.map((subject) => `${subject.subjectType}/${subject.slug}`);
}

describe(InputService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
        LoggerModule,
        SubjectModule,
      ],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [InputService],
    });
    service = database.module.get(InputService);
    await database.dataSource.transaction(
      async (entityManager: EntityManager) => {
        const subjects = database.module.get(SubjectService);

        // "Mercury" is both a planet and a metal: its slug is not unique across types.
        await subjects.seedSubjects(
          entityManager,
          { entity: AstrologyPlanet },
          [
            { emoji: "♀️", name: "Venus", rank: 2, slug: "venus" },
            { emoji: "☿️", name: "Mercury", rank: 1, slug: "mercury" },
          ],
        );
        await subjects.seedSubjects(entityManager, { entity: Metal }, [
          { emoji: "☿️", name: "Mercury", rank: 1, slug: "mercury" },
        ]);
        await subjects.seedSubjects(entityManager, { entity: Color }, [
          { emoji: "🔴", name: "Red", rank: 1, slug: "red" },
        ]);
      },
    );
  }, STARTUP_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  describe("selectSubjects", () => {
    it("selects every subject of a type, ordered by their rank", async () => {
      expect.hasAssertions();

      const subjects = await service.selectSubjects({
        subjectSlugs: [],
        typeNames: ["astrology-planet"],
      });

      expect(labels(subjects)).toStrictEqual([
        "astrology-planet/mercury",
        "astrology-planet/venus",
      ]);
    });

    it("selects types in the order given, then subjects by slug, without repeating one", async () => {
      expect.hasAssertions();

      const subjects = await service.selectSubjects({
        subjectSlugs: ["red", "astrology-planet/venus"],
        typeNames: ["color", "astrology-planet"],
      });

      expect(labels(subjects)).toStrictEqual([
        "color/red",
        "astrology-planet/mercury",
        "astrology-planet/venus",
      ]);
    });

    it("selects a subject by a slug no other type uses", async () => {
      expect.hasAssertions();

      const subjects = await service.selectSubjects({
        subjectSlugs: ["venus"],
        typeNames: [],
      });

      expect(labels(subjects)).toStrictEqual(["astrology-planet/venus"]);
    });

    it("selects a subject whose slug is ambiguous when the type qualifies it", async () => {
      expect.hasAssertions();

      const subjects = await service.selectSubjects({
        subjectSlugs: ["metal/mercury"],
        typeNames: [],
      });

      expect(labels(subjects)).toStrictEqual(["metal/mercury"]);
    });

    it("refuses an ambiguous slug, naming the qualified choices", async () => {
      expect.hasAssertions();

      await expect(
        service.selectSubjects({ subjectSlugs: ["mercury"], typeNames: [] }),
      ).rejects.toThrow(
        'The subject slug "mercury" matches more than one subject: astrology-planet/mercury, metal/mercury. Qualify it as <type>/<subject>.',
      );
    });

    it("refuses an unknown type, naming it and the known ones", async () => {
      expect.hasAssertions();

      await expect(
        service.selectSubjects({ subjectSlugs: [], typeNames: ["nonsense"] }),
      ).rejects.toThrow(
        /^Unknown subject type "nonsense"\. Known types: .*astrology-planet/u,
      );
    });

    it("refuses a qualified slug whose type does not exist", async () => {
      expect.hasAssertions();

      await expect(
        service.selectSubjects({
          subjectSlugs: ["nonsense/mercury"],
          typeNames: [],
        }),
      ).rejects.toThrow(
        /^Unknown subject type "nonsense"\. Known types: .*astrology-planet/u,
      );
    });

    it("refuses an unknown subject, naming it", async () => {
      expect.hasAssertions();

      await expect(
        service.selectSubjects({ subjectSlugs: ["nonsense"], typeNames: [] }),
      ).rejects.toThrow('Unknown subject "nonsense"');
    });

    it("refuses a qualified slug whose type does not hold it", async () => {
      expect.hasAssertions();

      await expect(
        service.selectSubjects({
          subjectSlugs: ["color/venus"],
          typeNames: [],
        }),
      ).rejects.toThrow('Unknown subject "color/venus"');
    });

    it("refuses a type with no subjects instead of doing nothing", async () => {
      expect.hasAssertions();

      await expect(
        service.selectSubjects({ subjectSlugs: [], typeNames: ["chakra"] }),
      ).rejects.toThrow('The subject type "chakra" has no subjects');
      await expect(
        service.selectSubjects({
          subjectSlugs: [],
          typeNames: ["color", "chakra"],
        }),
      ).rejects.toThrow(InputError);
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
          service.selectSubjects({ subjectSlugs: [selector], typeNames: [] }),
        ).rejects.toThrow(`Malformed subject "${selector}"`);
      },
    );

    it("refuses a request that names no type and no subject", async () => {
      expect.hasAssertions();

      await expect(
        service.selectSubjects({ subjectSlugs: [], typeNames: [] }),
      ).rejects.toThrow(
        "Choose the subjects with --type <type> and/or --subject <slug>",
      );
    });
  });
});
