import path from "node:path";

// 🔐 Private Constants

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
