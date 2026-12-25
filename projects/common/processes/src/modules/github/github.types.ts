// 🏷️ Types

/** Which pull request comment `findComment` looks for. */
export interface FindCommentArguments {
  /** The login whose comments may be edited. */
  author: string;
  /** Hidden HTML comment that starts the body. */
  marker: string;
  /** The pull request's number. */
  pullRequest: number;
}

/** What `upsertComment` writes. */
export interface UpsertCommentArguments extends FindCommentArguments {
  /** The comment's text, without the marker. */
  body: string;
}
