// 🔐 Private Constants

// 🔑 Public Constants

/** The open issue pages. */
export const OPEN_ISSUES_ENDPOINT =
  "repos/{owner}/{repo}/issues?state=open&per_page=100";

/** Only the fields the assignment sweep needs. */
export const OPEN_ISSUES_QUERY = "map({number, pull_request, assignees})";
