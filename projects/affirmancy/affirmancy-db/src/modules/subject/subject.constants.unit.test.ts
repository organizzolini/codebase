import { describe, expect, it } from "vitest";

import { DATABASE_ENTITIES } from "../database/data-source.constants";

import { Subject } from "./modules/subject/subject.entities";
import { SUBJECT_ENTITIES, SUBJECT_TYPES } from "./subject.constants";

const KEBAB_CASE_PATTERN = /^[a-z]+(?:-[a-z]+)*$/u;

/** The type a class name gives: lower kebab case, as in `TarotCard` to `tarot-card`. */
function kebabCase(className: string): string {
  return className.replaceAll(/([a-z])([A-Z])/gu, "$1-$2").toLowerCase();
}

describe("subject types", () => {
  it("holds the 34 kinds of subject", () => {
    expect(SUBJECT_ENTITIES).toHaveLength(34);
    expect(SUBJECT_TYPES).toHaveLength(34);
  });

  it("names every type once, in lower kebab case", () => {
    expect(new Set(SUBJECT_TYPES).size).toBe(SUBJECT_TYPES.length);

    for (const subjectType of SUBJECT_TYPES) {
      expect(subjectType).toMatch(KEBAB_CASE_PATTERN);
    }
  });

  it("derives each type from its class name, except the number, whose class avoids the name Number", () => {
    const mismatches = SUBJECT_ENTITIES.filter(
      ({ name, subjectType }) => kebabCase(name) !== subjectType,
    ).map(({ name, subjectType }) => [name, subjectType]);

    expect(mismatches).toStrictEqual([["NumberSubject", "number"]]);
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
