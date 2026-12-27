import { Injectable } from "@nestjs/common";

import { LINE_COMMENT_MARKER_PATTERN } from "../../comments.constants";

import type { CommentSpan, CommentToken } from "../../comments.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Reads block comments and the line comments around them. A line scanner, not a tokenizer, so a marker inside a string literal is read as a comment. Block comments use `indexOf`, since a regex on an unclosed block goes quadratic.
 */
@Injectable()
/* v8 ignore stop */
export class BlockCommentsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every `/* *\/` comment's span, left to right and never overlapping. */
  private findBlockComments(content: string): { end: number; start: number }[] {
    const spans: { end: number; start: number }[] = [];
    let cursor = 0;

    for (
      let start = content.indexOf("/*", cursor);
      start !== -1;
      start = content.indexOf("/*", cursor)
    ) {
      const close = content.indexOf("*/", start + 2);

      if (close === -1) {
        break;
      }

      const end = close + 2;

      spans.push({ end, start });
      cursor = end;
    }

    return spans;
  }

  /** Whether only whitespace precedes an offset on its own line. */
  private isOwnLine(content: string, index: number): boolean {
    const lineStart = content.lastIndexOf("\n", index - 1) + 1;

    return content.slice(lineStart, index).trim() === "";
  }

  /** The 1-indexed line an offset sits on. */
  private lineOf(content: string, index: number): number {
    return content.slice(0, index).split("\n").length;
  }

  /** Every block comment's span, as a positioned token. */
  private readBlocks(content: string): CommentSpan[] {
    return this.findBlockComments(content).map(({ end, start }) => ({
      end,
      start,
      token: {
        line: this.lineOf(content, start),
        ownLine: this.isOwnLine(content, start),
        prose: content.slice(start + 2, end - 2),
        source: content.slice(start, end),
      },
    }));
  }

  /** Every match of a comment pattern, as a positioned token. */
  private readMatches(content: string, pattern: RegExp): CommentSpan[] {
    return [...content.matchAll(pattern)].map((match) => {
      const source = match[0];
      const start = match.index;

      return {
        end: start + source.length,
        start,
        token: {
          line: this.lineOf(content, start),
          ownLine: this.isOwnLine(content, start),
          prose: source.replace(LINE_COMMENT_MARKER_PATTERN, ""),
          source,
        },
      };
    });
  }

  // 🌎 Public Methods

  /**
   * Reads every block comment and every match of the line patterns, in order. A line marker inside a block is dropped rather than measured twice.
   */
  read(content: string, linePatterns: readonly RegExp[]): CommentToken[] {
    const blocks = this.readBlocks(content);
    const lines = linePatterns
      .flatMap((pattern) => this.readMatches(content, pattern))
      .filter(
        (line) =>
          !blocks.some(
            (block) => line.start >= block.start && line.start < block.end,
          ),
      );

    return [...blocks, ...lines]
      .toSorted((first, second) => first.start - second.start)
      .map(({ token }) => token);
  }
}
