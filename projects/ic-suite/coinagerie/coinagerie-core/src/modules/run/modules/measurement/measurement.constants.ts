import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { z } from "zod";

// 🔐 Private Constants

const manifestSchema = z.object({ name: z.string().min(1) });

/** The files that name a project, the first that does winning. */
const MANIFEST_NAMES = ["project.json", "package.json"] as const;

/** What a scaffolding template writes where a name goes. */
const PLACEHOLDER = "{{";

// 🔑 Public Constants

// 🚨 Errors

/** A project whose configuration or glossary cannot be read. */
export class UnmeasuredProjectError extends Error {
  constructor(directory: string, cause: unknown) {
    super(
      `Could not measure ${directory}: ${cause instanceof Error ? cause.message : String(cause)}`,
      { cause },
    );
    this.name = "UnmeasuredProjectError";
  }
}

/** The folder a configuration file belongs to, templates aside. */
export const projectOf = (
  file: string,
  configurationPath: string,
): string | undefined => {
  const suffix = path.posix.join("/", configurationPath);
  const rooted = `/${file}`;

  if (!rooted.endsWith(suffix) || file.includes(PLACEHOLDER)) return undefined;

  return rooted.slice(1, -suffix.length) || ".";
};

/** A project's name as its manifest gives it, else its folder. */
export const nameProject = (
  workspaceRoot: string,
  directory: string,
): string => {
  for (const manifest of MANIFEST_NAMES) {
    const file = path.join(workspaceRoot, directory, manifest);

    if (!existsSync(file)) continue;

    const parsed = manifestSchema.safeParse(
      JSON.parse(readFileSync(file, "utf8")),
    );

    if (parsed.success) return parsed.data.name;
  }

  return directory;
};
