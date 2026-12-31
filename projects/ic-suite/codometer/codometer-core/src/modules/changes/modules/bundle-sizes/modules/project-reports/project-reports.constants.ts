import { BEFORE_BRANCH_PREFIX } from "../../../../changes.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** What was wrong with a top configuration before the branch. */
export const TOP_CONFIGURATION_STATES = {
  absent: "git had no file of this name, nor one it was renamed from",
  unreadable: "could not be loaded",
  withoutChanges: "declared no `changes`",
};

/** Why a baseline's report may be missed: what named it is unknown. */
export const explainUnknownNames = (
  state: string,
  configuration: string,
): string =>
  `${BEFORE_BRANCH_PREFIX}${state}, so each project's configuration was looked for by the name it has now, \`${configuration}\`. Bundle sizes that one of another name led to are not compared.`;
