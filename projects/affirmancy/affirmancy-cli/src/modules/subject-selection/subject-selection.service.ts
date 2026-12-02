import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";

import { Subject, SubjectCategory } from "@codebase/affirmancy-db";
import { LoggerService } from "@codebase/observability";

import {
  SUBJECT_QUALIFIER,
  SubjectSelectionError,
} from "./subject-selection.constants";

import type { SubjectSelectors } from "./subject-selection.types";

/**
 * Resolves a command's `--category` and `--subject` flags to subjects, so
 * `generate` and `semantics` choose subjects the same way. Categories come
 * first, in the order given, each category's subjects in their `order`; then
 * the named subjects. A subject chosen twice is chosen once.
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

  /** The subjects of one category, in order; fails naming the category and the known ones when it does not exist. */
  private async subjectsOfCategory(categorySlug: string): Promise<Subject[]> {
    const category = await this.dataSource
      .getRepository(SubjectCategory)
      .findOneBy({ slug: categorySlug });

    if (category === null) {
      const known = await this.dataSource
        .getRepository(SubjectCategory)
        .find({ order: { slug: "ASC" } });

      throw new SubjectSelectionError(
        `Unknown subject category "${categorySlug}". Known categories: ${known.map(({ slug }) => slug).join(", ")}`,
      );
    }

    const subjects = await this.dataSource.getRepository(Subject).find({
      order: { order: "ASC" },
      relations: { category: true },
      where: { category: { id: category.id } },
    });

    if (subjects.length === 0) {
      throw new SubjectSelectionError(
        `The subject category "${categorySlug}" has no subjects`,
      );
    }

    return subjects;
  }

  /** The one subject a slug names; fails when it names none, or several in different categories. */
  private async subjectWithSlug(subjectSlug: string): Promise<Subject> {
    const parts = subjectSlug.split(SUBJECT_QUALIFIER);

    if (parts.length > 2 || parts.includes("")) {
      throw new SubjectSelectionError(
        `Malformed subject "${subjectSlug}": write <subject> or <category>/<subject>, with one slash at most`,
      );
    }

    const [categorySlug, slug] =
      parts.length === 2 ? parts : [undefined, subjectSlug];
    const matches = await this.dataSource.getRepository(Subject).find({
      relations: { category: true },
      where:
        categorySlug === undefined
          ? { slug }
          : { category: { slug: categorySlug }, slug },
    });
    const [match, ...others] = matches;

    if (match === undefined) {
      throw new SubjectSelectionError(`Unknown subject "${subjectSlug}"`);
    }

    if (others.length > 0) {
      const choices = matches
        .map((subject) => `${subject.category.slug}/${subject.slug}`)
        .toSorted();

      throw new SubjectSelectionError(
        `The subject slug "${subjectSlug}" matches more than one subject: ${choices.join(", ")}. Qualify it as <category>/<subject>.`,
      );
    }

    return match;
  }

  // 🌎 Public Methods

  /**
   * The subjects the flags name, without repeats. Fails, naming what is wrong,
   * when nothing is named, a category or subject does not exist, a category has
   * no subjects, or a subject slug is malformed or ambiguous.
   */
  async select({
    categorySlugs,
    subjectSlugs,
  }: SubjectSelectors): Promise<Subject[]> {
    if (categorySlugs.length === 0 && subjectSlugs.length === 0) {
      throw new SubjectSelectionError(
        "Choose the subjects with --category <slug> and/or --subject <slug>",
      );
    }

    const chosen = new Map<string, Subject>();
    const subjects: Subject[] = [];

    for (const categorySlug of categorySlugs) {
      subjects.push(...(await this.subjectsOfCategory(categorySlug)));
    }

    for (const subjectSlug of subjectSlugs) {
      subjects.push(await this.subjectWithSlug(subjectSlug));
    }

    for (const subject of subjects) {
      chosen.set(subject.id, subject);
    }

    return [...chosen.values()];
  }
}
