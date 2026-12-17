// 🏷️ Types

/**
 * Markdown file contents generated from one Perseus XML segment.
 */
export interface PerseusMarkdownFile {
  content: string;
  relativePath: string;
  title: string;
}

/**
 * Tree node from the GitHub trees API.
 */
export interface PerseusTreeNode {
  path: string;
  type: string;
}
