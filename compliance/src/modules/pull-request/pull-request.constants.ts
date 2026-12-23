// 🔐 Private Constants

// 🔑 Public Constants

export const MERGE_GROUP_EVENT = "merge_group";
export const PULL_REQUEST_EVENT = "pull_request";

export const DEPENDABOT_LOGIN = "dependabot[bot]";
export const GITHUB_ACTIONS_LOGIN = "github-actions[bot]";

/** Authors no issue plans: their pull requests close none. */
export const UNLINKED_AUTHOR_LOGINS: readonly string[] = [
  DEPENDABOT_LOGIN,
  GITHUB_ACTIONS_LOGIN,
];

/** How to run either command, printed when its input is unusable. */
export const PULL_REQUEST_USAGE_LINES = [
  "Usage: compliance pull-request <number> [write]",
  "   or: compliance pull-request-status <number> [write]",
  "   or: compliance pull-request-status --all [write]",
  "   or: GITHUB_EVENT_NAME=pull_request PULL_REQUEST_NUMBER=… compliance pull-request",
  "   or: GITHUB_EVENT_NAME=merge_group HEAD_REF=… compliance pull-request",
];
