import path from "node:path";

import { Injectable } from "@nestjs/common";

import type {
  UnmatchedInstance,
  UnmatchedReason,
} from "../../../instance-discovery/instance-discovery.types";
import type { TemplateDefinition } from "../../../template-discovery/template-discovery.types";
import type { InstanceFileResults } from "../../validation.types";
import type { ValidationFileResult } from "@conformetry/interface";

/**
 * Turns instances matching no template into ordinary findings.
 *
 * A glob asserts that a path holds generated code, so an unmatched path means drift or a wrong glob. Silently skipping it would hide both.
 */
@Injectable()
export class ValidationFindingsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Describes why an instance could not be attributed to one template. */
  private describeReason(args: {
    reason: UnmatchedReason;
    tiedTemplateNames: string[];
  }): { fix: string; message: string } {
    if (args.reason === "ambiguous") {
      const names = args.tiedTemplateNames.join(", ");

      return {
        fix: `Give the templates ${names} distinguishing files, or narrow the instance glob so only one applies.`,
        message: `Ambiguous instance: matches ${names} equally well`,
      };
    }

    return {
      fix: "Regenerate the instance from its template, or remove it from the instance globs if it is not generated code.",
      message: "Unmatched instance: no template explains this path",
    };
  }

  /**
   * The directory the templates share, shown on unmatched findings.
   *
   * No single template explains an unmatched instance.
   */
  private resolveTemplatesRootPath(templates: TemplateDefinition[]): string {
    const parentPaths = templates.map((template) => {
      return path.dirname(template.directoryPath);
    });

    return parentPaths.toSorted()[0] ?? "";
  }

  // 🌎 Public Methods

  /** Builds one finding per unmatched instance, in instance order. */
  public buildUnmatchedResults(args: {
    templates: TemplateDefinition[];
    unmatched: UnmatchedInstance[];
  }): ValidationFileResult[] {
    const templatesRootPath = this.resolveTemplatesRootPath(args.templates);

    return args.unmatched.map((instance) => {
      const instancePath = path.join(
        instance.instance.path,
        instance.instance.name,
      );

      return {
        differences: [
          {
            differenceType: "instance" as const,
            ...this.describeReason({
              reason: instance.reason,
              tiedTemplateNames: instance.tiedTemplateNames,
            }),
          },
        ],
        filename: instance.instance.name,
        instanceFilePath: instancePath,
        templateFilePath: templatesRootPath,
        // An unmatched instance is never scored — no template means no
        // requirements to weigh it against — so this total is never a
        // denominator. It fails the run on its own, before any threshold.
        totalWeight: 0,
      };
    });
  }

  /**
   * Adds one finding per placeholder nothing in the instance revealed.
   *
   * Differences quoting a stand-in value are dropped.
   */
  public reportMissingPlaceholders(args: {
    group: InstanceFileResults;
    missing: Record<string, string>;
  }): InstanceFileResults {
    const entries = Object.entries(args.missing);

    if (entries.length === 0) {
      return args.group;
    }

    const { instance } = args.group.instance;
    const fileResults = args.group.fileResults
      .map((fileResult) => {
        return {
          ...fileResult,
          differences: fileResult.differences.filter((difference) => {
            const text = JSON.stringify(difference);

            return !entries.some(([, value]) => text.includes(value));
          }),
        };
      })
      .filter((fileResult) => fileResult.differences.length > 0);

    return {
      ...args.group,
      fileResults: [
        {
          differences: entries.map(([name]) => {
            return {
              differenceType: "placeholder" as const,
              fix: `Supply ${name} in the instance group's substitutions, or restore the template text that uses {{${name}}} in the instance.`,
              message: `Could not infer {{${name}}}: no instance node aligned with the template text that uses it`,
              weight: 1,
            };
          }),
          filename: instance.name,
          instanceFilePath: path.join(instance.path, instance.name),
          templateFilePath: args.group.instance.template.directoryPath,
          totalWeight: entries.length,
        },
        ...fileResults,
      ],
      // Each placeholder nothing revealed is one requirement, unmet, so the
      // score says the instance could not be checked rather than reading 100%.
      totalWeight: args.group.totalWeight + entries.length,
    };
  }
}
