import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DATABASE_ENTITIES } from "../database/data-source.constants";
import { DatabaseSeedingService } from "../database/modules/database-seeding/database-seeding.service";

import { Color } from "./modules/subject/modules/element/modules/color/color.entities";
import { Subject } from "./modules/subject/subject.entities";
import { SUBJECT_ENTITIES } from "./subject.constants";
import { SubjectService } from "./subject.service";

import type { SubjectType } from "./modules/subject/subject-type.types";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { DataSource, Repository } from "typeorm";

const SUBJECT_ID = "00000000-0000-7000-8000-000000000001";

/** A data source whose one repository finds `row`, or nothing. */
function sourceFinding(row: null | Subject): DeepMocked<DataSource> {
  const source = createMock<DataSource>();

  source.getRepository.mockReturnValue(
    createMock<Repository<Subject>>({
      findOneBy: vi.fn<() => Promise<null | Subject>>().mockResolvedValue(row),
    }),
  );

  return source;
}

describe(SubjectService, () => {
  let service: SubjectService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SubjectService, {
      providers: [DatabaseSeedingService],
    }));
  });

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

  describe("subjectEntityOf", () => {
    it("returns the entity whose static type names the table", () => {
      expect(service.subjectEntityOf("color")).toBe(Color);
    });

    it("throws for a type no entity names", () => {
      expect(() => {
        Reflect.apply(
          (subjectType: SubjectType) => service.subjectEntityOf(subjectType),
          undefined,
          ["nonsense"],
        );
      }).toThrow("There is no subject type nonsense.");
    });
  });

  describe("findSubject", () => {
    it("reads the row from the table of the reference's type", async () => {
      expect.hasAssertions();

      const row = createMock<Subject>({ id: SUBJECT_ID, name: "Red" });
      const source = sourceFinding(row);

      await expect(
        service.findSubject(source, {
          subjectId: SUBJECT_ID,
          subjectType: "color",
        }),
      ).resolves.toBe(row);
      expect(source.getRepository).toHaveBeenCalledExactlyOnceWith(Color);
    });

    it("throws, naming the type and the id, when the table has no such row", async () => {
      expect.hasAssertions();

      const source = sourceFinding(null);

      await expect(
        service.findSubject(source, {
          subjectId: SUBJECT_ID,
          subjectType: "color",
        }),
      ).rejects.toThrow(`There is no color with the id ${SUBJECT_ID}.`);
    });
  });

  describe("assertDistinct", () => {
    it("accepts seeds whose names and slugs are all different", () => {
      expect(() => {
        service.assertDistinct("Season", [
          { name: "Spring" },
          { name: "Summer" },
        ]);
      }).not.toThrow();
    });

    it("names the repeated name", () => {
      expect(() => {
        service.assertDistinct("Season", [
          { name: "Spring" },
          { name: "Spring" },
        ]);
      }).toThrow("The Season seeds repeat the name: Spring.");
    });

    it("names the repeated slug, derived from the name when none is given", () => {
      expect(() => {
        service.assertDistinct("Season", [
          { name: "Late Spring" },
          { name: "Late-Spring" },
        ]);
      }).toThrow("The Season seeds repeat the slug: late-spring.");
    });

    it("reads a stated slug before deriving one", () => {
      expect(() => {
        service.assertDistinct("Season", [
          { name: "Spring", slug: "first" },
          { name: "Summer", slug: "first" },
        ]);
      }).toThrow("The Season seeds repeat the slug: first.");
    });
  });
});
