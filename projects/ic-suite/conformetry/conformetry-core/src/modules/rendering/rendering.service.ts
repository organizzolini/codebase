import { randomUUID } from "node:crypto";

import { Injectable } from "@nestjs/common";
import lodash from "lodash";
import mustache from "mustache";

import {
  MissingSubstitutionError,
  MUSTACHE_RENDER_OPTIONS,
  PLACEHOLDER_VALUE_PATTERN,
  PLACEHOLDER_VALUE_PREFIX,
} from "./rendering.constants";

import type { Substitutions } from "./rendering.types";
import type { TemplateSpans } from "mustache";

/**
 * Renders conformetry template placeholders.
 *
 * The single owner of template rendering. Generation and validation both render
 * through it, so validation never flags files the generator produced.
 */
@Injectable()
export class RenderingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Refuses to render a template asking for a value nobody supplied. */
  private assertEverySubstitutionSupplied(args: {
    subject: string;
    substitutions: Substitutions;
    template: string;
  }): void {
    const placeholders = this.collectInterpolatedNames(args.template).filter(
      (name) => !Object.hasOwn(args.substitutions, name),
    );

    if (placeholders.length > 0) {
      throw new MissingSubstitutionError({
        placeholders,
        subject: args.subject,
      });
    }
  }

  /** Nests each dotted name, which mustache reads as a path into an object. */
  private nestDottedNames(substitutions: Substitutions): object {
    const view = { ...substitutions };

    for (const [name, value] of Object.entries(substitutions)) {
      if (name.includes(".")) {
        lodash.set(view, name, value);
      }
    }

    return view;
  }

  // 🌎 Public Methods

  /**
   * Derives the case variants every template can reference from one name.
   *
   * Explicit inputs with the same key override these.
   */
  public buildNameSubstitutions(name: string): Substitutions {
    const camelCaseName = lodash.camelCase(name);

    return {
      nameCamelCase: camelCaseName,
      nameKebabCase: lodash.kebabCase(name),
      namePascalCase: lodash.upperFirst(camelCaseName),
      nameSnakeCase: lodash.snakeCase(name),
    };
  }

  /**
   * Reads what each placeholder value in `templateText` stands for in `instanceText`.
   *
   * Returns `undefined` when the instance text does not fit the template pattern.
   */
  public capturePlaceholderValues(args: {
    instanceText: string;
    templateText: string;
  }): Record<string, string> | undefined {
    const values = args.templateText.match(PLACEHOLDER_VALUE_PATTERN) ?? [];

    if (values.length === 0) {
      return undefined;
    }

    // A placeholder value is letters and digits only, so escaping the whole
    // text leaves every value intact for the replacement to find.
    const pattern = lodash
      .escapeRegExp(args.templateText)
      .replaceAll(PLACEHOLDER_VALUE_PATTERN, String.raw`([\s\S]+?)`);
    const match = new RegExp(`^${pattern}$`, "u").exec(args.instanceText);

    if (match === null) {
      return undefined;
    }

    const captures: Record<string, string> = {};

    // Earlier occurrences win, so the first text a value captured is kept.
    for (const [index, value] of values.entries()) {
      captures[value] ??= match[index + 1] ?? "";
    }

    return captures;
  }

  /**
   * Every placeholder a template interpolates, deduplicated.
   *
   * Mustache's own parser decides what counts, so comments and partials are not placeholders.
   */
  public collectInterpolatedNames(template: string): string[] {
    const names = new Set<string>();
    const walk = (spans: TemplateSpans): void => {
      for (const span of spans) {
        // A span is [type, value, start, end, children?]; indexed rather than
        // destructured because the offsets between are not needed.
        const type = span[0];
        const value = span[1];
        const children = span[4];

        if ((type === "name" || type === "&") && value !== ".") {
          names.add(value);
        }

        if (Array.isArray(children)) {
          walk(children);
        }
      }
    };

    walk(mustache.parse(template));

    return [...names];
  }

  /**
   * Creates a random stand-in for a placeholder nothing supplied, so validation can find the real value.
   */
  public createPlaceholderValue(): string {
    return `${PLACEHOLDER_VALUE_PREFIX}${randomUUID().replaceAll("-", "")}`;
  }

  /**
   * Renders template contents with mustache, HTML escaping disabled. Throws
   * `MissingSubstitutionError` for a placeholder with no value; `subject` names the template.
   */
  public renderContent(args: {
    subject?: string;
    substitutions: Substitutions;
    templateContent: string;
  }): string {
    this.assertEverySubstitutionSupplied({
      subject: args.subject ?? "a template file",
      substitutions: args.substitutions,
      template: args.templateContent,
    });

    return mustache.render(
      args.templateContent,
      this.nestDottedNames(args.substitutions),
      {},
      MUSTACHE_RENDER_OPTIONS,
    );
  }

  /**
   * Renders a template path with mustache.
   *
   * Uses the same placeholders as contents, so a dunder such as `__init__` is never read as one.
   */
  public renderPath(args: {
    subject?: string;
    substitutions: Substitutions;
    templatePath: string;
  }): string {
    this.assertEverySubstitutionSupplied({
      subject: args.subject ?? args.templatePath,
      substitutions: args.substitutions,
      template: args.templatePath,
    });

    return mustache.render(
      args.templatePath,
      this.nestDottedNames(args.substitutions),
      {},
      MUSTACHE_RENDER_OPTIONS,
    );
  }
}
