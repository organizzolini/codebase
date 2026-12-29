import { skyfieldTargetSchema } from "./use-skyfield-target.constants";

import type { SkyfieldTarget } from "./use-skyfield-target.types";

// 🌎 Public Functions

/** Reads a `skyfield.focus` value, or nothing when it names no known target. */
export function parseSkyfieldTarget(
  value: unknown,
): SkyfieldTarget | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const [kind, ...parts] = value.split(":");
  const [first, ...rest] = parts;

  if (kind === "aspect") {
    return skyfieldTargetSchema.safeParse({
      bodySlugs: [...new Set(rest)].toSorted(),
      kind,
      slug: first,
    }).data;
  }

  return parts.length === 1
    ? skyfieldTargetSchema.safeParse(
        kind === "star"
          ? { hipparcosNumber: first, kind }
          : { kind, slug: first },
      ).data
    : undefined;
}

// 🔏 Private Functions
