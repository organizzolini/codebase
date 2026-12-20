import _ from "lodash";

// 🌎 Public Functions

/**
 * Names a body as every summary, description, and tag does, via lodash start
 * case. Plain, not a service method: `tag-map.constants.ts` calls it while it
 * loads, where no injection exists.
 */
export function bodyDisplayName(body: string): string {
  return _.startCase(body);
}

// 🔏 Private Functions
