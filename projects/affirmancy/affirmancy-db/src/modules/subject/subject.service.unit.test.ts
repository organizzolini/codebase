import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { findSubject, subjectEntityOf } from "../../index";
import { DATABASE_ENTITIES } from "../database/data-source.constants";

import { Color } from "./modules/subject/modules/element/modules/color/color.entities";
import { Subject } from "./modules/subject/subject.entities";
import { SUBJECT_ENTITIES } from "./subject.constants";
import { SubjectService } from "./subject.service";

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
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SubjectService);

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

  describe("slugify", () => {
    it.each([
      ["Queen of Cups", "queen-of-cups"],
      ["The Fool", "the-fool"],
      ["Kether (Crown)", "kether-crown"],
      ["Café au Lait", "cafe-au-lait"],
      ["  Spaced   Out!  ", "spaced-out"],
      ["Ace--of__Wands", "ace-of-wands"],
      ["Third Eye Chakra (Ajna)", "third-eye-chakra-ajna"],
      ["Rank 10 & 11", "rank-10-11"],
    ])("turns %s into %s", async (name, expectedSlug) => {
      const { instance } = await buildTestingModule(SubjectService);

      expect(instance.slugify(name)).toBe(expectedSlug);
    });

    it("returns an empty slug when nothing alphanumeric remains", async () => {
      const { instance } = await buildTestingModule(SubjectService);

      expect(instance.slugify("!!!")).toBe("");
    });

    it("is idempotent", async () => {
      const { instance } = await buildTestingModule(SubjectService);

      expect(instance.slugify(instance.slugify("Wheel of Fortune"))).toBe(
        "wheel-of-fortune",
      );
    });
  });

  describe(subjectEntityOf, () => {
    it("returns the entity whose static type names the table", () => {
      expect(subjectEntityOf("color")).toBe(Color);
    });

    it("throws for a type no entity names", () => {
      expect(() => {
        Reflect.apply(subjectEntityOf, undefined, ["nonsense"]);
      }).toThrow("There is no subject type nonsense.");
    });
  });

  describe(findSubject, () => {
    it("reads the row from the table of the reference's type", async () => {
      expect.hasAssertions();

      const row = createMock<Subject>({ id: SUBJECT_ID, name: "Red" });
      const source = sourceFinding(row);

      await expect(
        findSubject(source, { subjectId: SUBJECT_ID, subjectType: "color" }),
      ).resolves.toBe(row);
      expect(source.getRepository).toHaveBeenCalledExactlyOnceWith(Color);
    });

    it("throws, naming the type and the id, when the table has no such row", async () => {
      expect.hasAssertions();

      const source = sourceFinding(null);

      await expect(
        findSubject(source, { subjectId: SUBJECT_ID, subjectType: "color" }),
      ).rejects.toThrow(`There is no color with the id ${SUBJECT_ID}.`);
    });
  });

  describe("assertDistinct", () => {
    it("accepts seeds whose names and slugs are all different", async () => {
      const { instance } = await buildTestingModule(SubjectService);

      expect(() => {
        instance.assertDistinct("Season", [
          { name: "Spring" },
          { name: "Summer" },
        ]);
      }).not.toThrow();
    });

    it("names the repeated name", async () => {
      const { instance } = await buildTestingModule(SubjectService);

      expect(() => {
        instance.assertDistinct("Season", [
          { name: "Spring" },
          { name: "Spring" },
        ]);
      }).toThrow("The Season seeds repeat the name: Spring.");
    });

    it("names the repeated slug, derived from the name when none is given", async () => {
      const { instance } = await buildTestingModule(SubjectService);

      expect(() => {
        instance.assertDistinct("Season", [
          { name: "Late Spring" },
          { name: "Late-Spring" },
        ]);
      }).toThrow("The Season seeds repeat the slug: late-spring.");
    });

    it("reads a stated slug before deriving one", async () => {
      const { instance } = await buildTestingModule(SubjectService);

      expect(() => {
        instance.assertDistinct("Season", [
          { name: "Spring", slug: "first" },
          { name: "Summer", slug: "first" },
        ]);
      }).toThrow("The Season seeds repeat the slug: first.");
    });
  });
});
