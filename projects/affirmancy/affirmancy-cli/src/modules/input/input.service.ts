import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DataSource } from "typeorm";

import { THREAD_KINDS, THREAD_VIEW_FORMATS } from "@codebase/affirmancy-core";
import {
  SUBJECT_ENTITIES,
  SUBJECT_TYPES,
  SubjectService,
} from "@codebase/affirmancy-db";
import { LoggerService } from "@codebase/observability";

import { INPUT_VARIABLE_PREFIX } from "../../affirmancy-cli.constants";

import {
  DEFAULT_THREAD_FORMAT,
  DEFAULT_THREAD_LIMIT,
  InputError,
  SUBJECT_QUALIFIER,
  SWITCH_OFF_VALUES,
  SWITCH_ON_VALUES,
} from "./input.constants";

import type {
  GenerateAffirmationsFlags,
  GenerateAffirmationsInput,
  InputFlag,
  SelectedSubject,
  SubjectSelectors,
  ThreadFlags,
  ThreadInput,
  ThreadsFlags,
  ThreadsInput,
} from "./input.types";
import type {
  Subject,
  SubjectEntity,
  SubjectType,
} from "@codebase/affirmancy-db";

/**
 * Resolves what a command was asked to do: the flag, then its
 * `AFFIRMANCY_<FLAG>` variable, then the default. A wrong value fails naming
 * both. It also turns type and subject slugs into subjects.
 */
@Injectable()
export class InputService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configuration: ConfigService,
    private readonly dataSource: DataSource,
    private readonly subjectService: SubjectService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(InputService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The flag and its variable, as an error names them. */
  private describeFlag(flag: InputFlag): string {
    return `--${flag} (or ${this.variableName(flag)})`;
  }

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
      throw new InputError(
        `Unknown subject type "${typeName}". Known types: ${SUBJECT_TYPES.toSorted().join(", ")}`,
      );
    }

    return entities;
  }

  /** The variable's text, or `undefined` when it is unset or empty. */
  private readVariable(flag: InputFlag): string | undefined {
    const value = this.configuration.get<string>(this.variableName(flag));

    return value === undefined || value.trim() === ""
      ? undefined
      : value.trim();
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
      throw new InputError(
        `Unknown subject type "${typeName}". Known types: ${SUBJECT_TYPES.toSorted().join(", ")}`,
      );
    }

    const subjects = await this.dataSource
      .getRepository<Subject>(this.subjectService.subjectEntityOf(subjectType))
      .find({ order: { rank: "ASC" } });

    if (subjects.length === 0) {
      throw new InputError(`The subject type "${subjectType}" has no subjects`);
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
      throw new InputError(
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
      throw new InputError(`Unknown subject "${subjectSlug}"`);
    }

    if (others.length > 0) {
      const choices = matches
        .map((subject) => `${subject.subjectType}/${subject.slug}`)
        .toSorted();

      throw new InputError(
        `The subject slug "${subjectSlug}" matches more than one subject: ${choices.join(", ")}. Qualify it as <type>/<subject>.`,
      );
    }

    return match;
  }

  // 🌎 Public Methods

  /** The flag's value among the choices; `undefined` when neither the command line nor the variable gives one. */
  choice<Choice extends string>(
    flag: InputFlag,
    commandLine: string | undefined,
    choices: readonly Choice[],
  ): Choice | undefined {
    const value = commandLine ?? this.readVariable(flag);

    if (value === undefined) {
      return undefined;
    }

    const choice = choices.find((candidate) => candidate === value);

    if (choice === undefined) {
      throw new InputError(
        `${this.describeFlag(flag)} must be one of ${choices.join(", ")}, not "${value}"`,
      );
    }

    return choice;
  }

  /** Collects a repeatable, comma-separated flag: `--type a,b --type c` gives `[a, b, c]`. */
  collectValues(value: string, previous: readonly string[] = []): string[] {
    return [
      ...previous,
      ...value
        .split(",")
        .map((part) => part.trim())
        .filter((part) => part.length > 0),
    ];
  }

  /** The grammars and subjects `generate-affirmations` works on; fails naming what is wrong or missing. */
  async generateAffirmationsInput(
    flags: GenerateAffirmationsFlags,
  ): Promise<GenerateAffirmationsInput> {
    const grammarIds = this.list("grammar", flags.grammar);
    const subjects = await this.selectSubjects({
      subjectSlugs: this.list("subject", flags.subject),
      typeNames: this.list("type", flags.type),
    });

    return {
      ...(flags.grammar === undefined && grammarIds.length === 0
        ? {}
        : { grammarIds }),
      subjects,
    };
  }

  /** The flag's values: the command line's, else the variable's comma list, else none. */
  list(flag: InputFlag, commandLine: readonly string[] | undefined): string[] {
    if (commandLine !== undefined) {
      return [...commandLine];
    }

    const value = this.readVariable(flag);

    return value === undefined ? [] : this.collectValues(value);
  }

  /**
   * The subjects the flags name, without repeats; fails naming what is wrong or
   * missing.
   */
  async selectSubjects({
    subjectSlugs,
    typeNames,
  }: SubjectSelectors): Promise<SelectedSubject[]> {
    if (typeNames.length === 0 && subjectSlugs.length === 0) {
      throw new InputError(
        `Choose the subjects with --type <type> and/or --subject <slug> (or ${this.variableName("type")} and ${this.variableName("subject")})`,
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

  /** Whether a switch is on: the command line turns it on, else the variable says, else it is off. */
  switchOn(flag: InputFlag, commandLine: boolean | undefined): boolean {
    if (commandLine !== undefined) {
      return commandLine;
    }

    const value = this.readVariable(flag)?.toLowerCase();

    if (value === undefined || SWITCH_OFF_VALUES.includes(value)) {
      return false;
    }

    if (!SWITCH_ON_VALUES.includes(value)) {
      throw new InputError(
        `${this.describeFlag(flag)} must be one of ${[...SWITCH_ON_VALUES, ...SWITCH_OFF_VALUES].join(", ")}, not "${value}"`,
      );
    }

    return true;
  }

  /** The flag's text: the command line's, else the variable's. */
  text(flag: InputFlag, commandLine: string | undefined): string | undefined {
    return commandLine ?? this.readVariable(flag);
  }

  /** How `thread` prints: the format, markdown unless JSON is asked for, and whether to add the messages. */
  threadInput(flags: ThreadFlags): ThreadInput {
    return {
      format:
        this.choice("format", flags.format, THREAD_VIEW_FORMATS) ??
        DEFAULT_THREAD_FORMAT,
      includeMessages: this.switchOn("messages", flags.messages),
    };
  }

  /** Which threads `threads` lists: the kind and subject filters, and how many. */
  threadsInput(flags: ThreadsFlags): ThreadsInput {
    const kind = this.choice("kind", flags.kind, THREAD_KINDS);
    const subjectSlug = this.text("subject", flags.subject);

    return {
      ...(kind === undefined ? {} : { kind }),
      limit: this.wholeNumber("limit", flags.limit, 1) ?? DEFAULT_THREAD_LIMIT,
      ...(subjectSlug === undefined ? {} : { subjectSlug }),
    };
  }

  /** The variable that stands in for a long flag name, such as `limit`. */
  variableName(flag: string): string {
    return `${INPUT_VARIABLE_PREFIX}${flag.replaceAll("-", "_").toUpperCase()}`;
  }

  /** The flag's whole number of at least `minimum`; `undefined` when neither the command line nor the variable gives one. */
  wholeNumber(
    flag: InputFlag,
    commandLine: string | undefined,
    minimum: number,
  ): number | undefined {
    const value = commandLine ?? this.readVariable(flag);

    if (value === undefined) {
      return undefined;
    }

    const number = Number(value);

    if (!Number.isInteger(number) || number < minimum) {
      throw new InputError(
        `${this.describeFlag(flag)} must be a whole number of at least ${minimum}, not "${value}"`,
      );
    }

    return number;
  }
}
