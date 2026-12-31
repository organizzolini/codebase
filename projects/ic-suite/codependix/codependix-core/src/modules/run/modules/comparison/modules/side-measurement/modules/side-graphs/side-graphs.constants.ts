import { z } from "zod";

import type { MeasuredNode } from "@codependix/interface";

// 🔐 Private Constants

/** Errors an error carries, as Nx's graph ones do. */
const listSchema = z.array(z.unknown());

/** The plugin Nx names on an error. */
const namePlugin = (error: Error): string =>
  "pluginName" in error && typeof error.pluginName === "string"
    ? `[${error.pluginName}] `
    : "";

// 🔑 Public Constants

/** An error's own words, with every error and cause under it that they do not repeat. */
export const describeError = (error: unknown): string => {
  const tuple = listSchema.safeParse(error);

  if (tuple.success) {
    return tuple.data
      .map((part) => describeError(part))
      .filter((part) => part !== "")
      .join(": ");
  }

  if (!(error instanceof Error)) return typeof error === "string" ? error : "";

  const inner = [
    ...listSchema.catch([]).parse("errors" in error ? error.errors : []),
    error.cause,
  ]
    .map((nested) => describeError(nested))
    .filter((nested) => nested !== "" && !error.message.includes(nested));

  return [`${namePlugin(error)}${error.message}`, ...inner].join("\n");
};

/** An Nx project as a node, which is its own project. */
export const nodeOfProject = (name: string): MeasuredNode => ({
  name,
  project: name,
});
