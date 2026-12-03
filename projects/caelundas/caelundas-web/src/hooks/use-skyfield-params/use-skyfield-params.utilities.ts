import {
  SKYFIELD_KEYS,
  skySearchValueSchema,
} from "./use-skyfield-params.constants";

import type {
  SkyfieldParameters as SkyfieldParameters,
  SkySearchValue,
} from "./use-skyfield-params.types";

// 🔏 Private Functions

/**
 * A link without the old `sky` spelling of the skyfield keys, so a write leaves only the new.
 */
export function omitOldSkyKeys(
  search: Partial<SkyfieldParameters>,
): Partial<SkyfieldParameters> {
  return Object.fromEntries(
    Object.entries(search).filter(
      ([key]) => key !== "sky" && !key.startsWith("sky."),
    ),
  );
}

// 🌎 Public Functions

/**
 * Reads the backdrop's keys, each falling back to its old `sky` spelling, so a link from before the rename still opens.
 */
export function readSkyfieldParameters(
  search: Readonly<Record<string, unknown>>,
): SkyfieldParameters {
  const parameters: Record<string, SkySearchValue | undefined> = {};

  for (const key of SKYFIELD_KEYS) {
    parameters[key] =
      parseSkyValue(search[key]) ??
      parseSkyValue(search[key.replace(/^skyfield/u, "sky")]);
  }

  return parameters;
}

/**
 * Keeps a sky key's value when it parses as a number, boolean or text, and forgets anything else.
 */
function parseSkyValue(value: unknown): SkySearchValue | undefined {
  return skySearchValueSchema.safeParse(value).data;
}
