import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import {
  SUBJECT_ENTITIES,
  SUBJECT_TYPES,
  subjectEntityOf,
} from "@codebase/affirmancy-db";
import { LoggerService } from "@codebase/observability";

import {
  SUBJECT_QUALIFIER,
  SubjectSelectionError,
} from "./subject-selection.constants";

import type {
  SelectedSubject,
  SubjectSelectors,
} from "./subject-selection.types";
import type {
  Subject,
  SubjectEntity,
  SubjectType,
} from "@codebase/affirmancy-db";

/**
 * Resolves a command's `--type` and `--subject` flags to subjects, so
 * `generate-affirmations` and `semantics` choose subjects the same way. Types come first, in
 * the order given, each type's subjects in their `rank`; then the named
 * subjects. A subject chosen twice is chosen once.
 */
@Injectable()
export class SubjectSelectionService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SubjectSelectionService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The entities of the named type, or of every type when none is named. */
  private entitiesNamed(
    typeName: string | undefined,
  ): readonly SubjectEntity[] {
    if (typeName === undefined) {
      return SUBJECT_ENTITIES;
    }

    const entities = SUBJECT_ENTITIES.filter(
      ({ subjectType }) => subjectType === typeName,
    );

    if (entities.length === 0) {
      throw new SubjectSelectionError(
        `Unknown subject type "${typeName}". Known types: ${SUBJECT_TYPES.toSorted().join(", ")}`,
      );
    }

    return entities;
  }

  /** A subject as a command works with it. */
  private selected(
    subject: Subject,
    subjectType: SubjectType,
  ): SelectedSubject {
    return {
      name: subject.name,
      slug: subject.slug,
      subjectId: subject.id,
      subjectType,
    };
  }

  /** The subjects of one type, in order; fails naming the type and the known ones when it does not exist. */
  private async subjectsOfType(typeName: string): Promise<SelectedSubject[]> {
    const subjectType = SUBJECT_TYPES.find(
      (candidate) => candidate === typeName,
    );

    if (subjectType === undefined) {
      throw new SubjectSelectionError(
        `Unknown subject type "${typeName}". Known types: ${SUBJECT_TYPES.toSorted().join(", ")}`,
      );
    }

    const subjects = await this.dataSource
      .getRepository<Subject>(subjectEntityOf(subjectType))
      .find({ order: { rank: "ASC" } });

    if (subjects.length === 0) {
      throw new SubjectSelectionError(
        `The subject type "${subjectType}" has no subjects`,
      );
    }

    return subjects.map((subject) => this.selected(subject, subjectType));
  }

  /** Every subject of these entities that has the slug. */
  private async subjectsWithSlug(
    entities: readonly SubjectEntity[],
    slug: string,
  ): Promise<SelectedSubject[]> {
    const matches: SelectedSubject[] = [];

    for (const entity of entities) {
      const subject = await this.dataSource
        .getRepository<Subject>(entity)
        .findOneBy({ slug });

      if (subject !== null) {
        matches.push(this.selected(subject, entity.subjectType));
      }
    }

    return matches;
  }

  /** The one subject a slug names; fails when it names none, or several of different types. */
  private async subjectWithSlug(subjectSlug: string): Promise<SelectedSubject> {
    const parts = subjectSlug.split(SUBJECT_QUALIFIER);

    if (parts.length > 2 || parts.includes("")) {
      throw new SubjectSelectionError(
        `Malformed subject "${subjectSlug}": write <subject> or <type>/<subject>, with one slash at most`,
      );
    }

    const [typeName, slug] =
      parts.length === 2 ? parts : [undefined, subjectSlug];
    const matches = await this.subjectsWithSlug(
      this.entitiesNamed(typeName),
      slug,
    );

    const [match, ...others] = matches;

    if (match === undefined) {
      throw new SubjectSelectionError(`Unknown subject "${subjectSlug}"`);
    }

    if (others.length > 0) {
      const choices = matches
        .map((subject) => `${subject.subjectType}/${subject.slug}`)
        .toSorted();

      throw new SubjectSelectionError(
        `The subject slug "${subjectSlug}" matches more than one subject: ${choices.join(", ")}. Qualify it as <type>/<subject>.`,
      );
    }

    return match;
  }

  // 🌎 Public Methods

  /**
   * The subjects the flags name, without repeats; fails naming what is wrong or
   * missing.
   */
  async select({
    subjectSlugs,
    typeNames,
  }: SubjectSelectors): Promise<SelectedSubject[]> {
    if (typeNames.length === 0 && subjectSlugs.length === 0) {
      throw new SubjectSelectionError(
        "Choose the subjects with --type <type> and/or --subject <slug>",
      );
    }

    const chosen = new Map<string, SelectedSubject>();
    const subjects: SelectedSubject[] = [];

    for (const typeName of typeNames) {
      subjects.push(...(await this.subjectsOfType(typeName)));
    }

    for (const subjectSlug of subjectSlugs) {
      subjects.push(await this.subjectWithSlug(subjectSlug));
    }

    for (const subject of subjects) {
      chosen.set(`${subject.subjectType}/${subject.subjectId}`, subject);
    }

    return [...chosen.values()];
  }
}
