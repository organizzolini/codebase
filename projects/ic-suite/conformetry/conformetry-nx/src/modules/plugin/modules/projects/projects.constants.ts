import { z } from "zod";

// 🔐 Private Constants

/** A name as Nx takes one; anything else counts as absent. */
const nameSchema = z
  .unknown()
  .optional()
  .transform((name) => (typeof name === "string" ? name : undefined));

/** The text entries of a list, none for anything else. */
const textListSchema = z
  .array(z.unknown())
  .catch([])
  .transform((entries) => {
    return entries.filter((entry) => typeof entry === "string");
  });

// 🔑 Public Constants

/** The file configuring a project for Nx alone. */
export const PROJECT_JSON_FILENAME = "project.json";

/** The manifest that also makes a workspace package a project. */
export const PACKAGE_JSON_FILENAME = "package.json";

/** What a `project.json` says of a project's name and tags. */
export const projectJsonSchema = z
  .object({ name: nameSchema, tags: textListSchema })
  .catch({ name: undefined, tags: [] });

/** What a `package.json` says of them, under `nx` and by itself. */
export const packageJsonSchema = z
  .object({
    keywords: textListSchema,
    name: nameSchema,
    nx: projectJsonSchema,
    private: z.unknown().optional(),
  })
  .catch({
    keywords: [],
    name: undefined,
    nx: { name: undefined, tags: [] },
    private: undefined,
  });
