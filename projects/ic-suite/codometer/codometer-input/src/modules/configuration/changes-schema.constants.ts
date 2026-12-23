// 🔐 Private Constants

import { CODOMETER_CHANGE_KINDS } from "@codometer/interface";
import esquery from "esquery";
import { z } from "zod";

import type {
  CodometerChanges,
  CodometerChangeType,
} from "@codometer/interface";

/** One glob, or a list of them. */
const globsSchema = z.union([z.string().min(1), z.array(z.string().min(1))]);

/** Says what is wrong with what a type matches. */
const describeMatchProblems = (type: CodometerChangeType): string[] => {
  const hasFiles = [type.files ?? []].flat().length > 0;
  const hasFolders = [type.folders ?? []].flat().length > 0;

  if (hasFiles && hasFolders) {
    return ['names both "files" and "folders": remove one.'];
  }

  return hasFiles || hasFolders
    ? []
    : ['matches nothing: add one of "files" or "folders".'];
};

/** Says which of a type's fields cannot go together. */
const describeFieldProblems = (type: CodometerChangeType): string[] => {
  const problems: string[] = [];
  const hasFolders = [type.folders ?? []].flat().length > 0;

  if (hasFolders && type.selector !== undefined) {
    problems.push(
      'matches folders, which no selector can search: remove "selector", or match "files".',
    );
  }

  for (const field of ["prefix", "selectors"] as const) {
    if (hasFolders && type.name?.[field] !== undefined) {
      problems.push(
        `matches folders, which no selector can search: remove "name.${field}", or match "files".`,
      );
    }
  }

  if (hasFolders && type.extent !== undefined) {
    problems.push(
      'matches folders, and each owns all it holds: remove "extent".',
    );
  }

  if (type.changes?.length === 0) {
    problems.push(
      'has an empty "changes", so it could never be listed: name a change, or remove "changes".',
    );
  }

  return problems;
};

/** Says which of a type's fields need a selector it does not have. */
const describeDeclarationProblems = (type: CodometerChangeType): string[] => {
  if (type.selector !== undefined) {
    return [];
  }

  const problems: string[] = [];

  if (type.extent === "declaration") {
    problems.push(
      'has the extent "declaration" and nothing to declare it: add a "selector", or choose another extent.',
    );
  }

  if (type.name?.from === "declaration") {
    problems.push(
      'takes its name from a declaration and has none: add a "selector", or change "name.from".',
    );
  }

  return problems;
};

/** Says which of a type's selectors `esquery` cannot read. */
const describeSelectorProblems = (type: CodometerChangeType): string[] =>
  [
    ["selector", type.selector],
    ["name.prefix", type.name?.prefix],
    ...(type.name?.selectors ?? []).map((selector, index) => [
      `name.selectors[${String(index)}]`,
      selector,
    ]),
  ].flatMap(([field, selector]) => {
    if (selector === undefined) {
      return [];
    }

    try {
      esquery.parse(selector);

      return [];
    } catch (error) {
      return [
        `has a "${String(field)}" that is not a selector: ${String(error)} Correct it.`,
      ];
    }
  });

/** One kind of thing a change report lists. */
const changeTypeSchema: z.ZodType<CodometerChangeType> = z
  .strictObject({
    changes: z.array(z.enum(CODOMETER_CHANGE_KINDS)).optional(),
    countsIgnored: z.boolean().optional(),
    emoji: z.string().min(1),
    exclude: z.array(z.string().min(1)).optional(),
    extent: z.enum(["declaration", "file", "folder", "stem"]).optional(),
    files: globsSchema.optional(),
    folders: globsSchema.optional(),
    label: z.string().min(1),
    name: z
      .strictObject({
        from: z.enum(["declaration", "file", "folder"]).optional(),
        prefix: z.string().min(1).optional(),
        selectors: z.array(z.string().min(1)).optional(),
        trimSuffix: z.string().min(1).optional(),
      })
      .optional(),
    plural: z.string().min(1),
    selector: z.string().min(1).optional(),
  })
  .superRefine((type, context) => {
    for (const problem of [
      ...describeMatchProblems(type),
      ...describeFieldProblems(type),
      ...describeDeclarationProblems(type),
      ...describeSelectorProblems(type),
    ]) {
      context.addIssue({
        code: "custom",
        message: `Change type "${type.label}" ${problem}`,
      });
    }
  });

// 🔑 Public Constants

/** Validates the `changes` of a configuration file. */
export const codometerChangesSchema: z.ZodType<CodometerChanges> =
  z.strictObject({
    ignore: z.array(z.string().min(1)).optional(),
    projects: z.strictObject({
      configuration: z.string().min(1),
      marker: z.string().min(1),
    }),
    types: z.array(changeTypeSchema).superRefine((types, context) => {
      const duplicated = types.find(
        (type, index) =>
          types.findIndex((other) => other.label === type.label) < index,
      );

      if (duplicated !== undefined) {
        context.addIssue({
          code: "custom",
          message: `Two change types share the label "${duplicated.label}": give each its own.`,
        });
      }
    }),
  });
