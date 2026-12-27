import { Injectable } from "@nestjs/common";

import { SQL_LINE_COMMENT_PATTERN } from "../../../languages/modules/pattern-languages/modules/sql/sql.constants";
import { BlockCommentsService } from "../block-comments/block-comments.service";

import type { CommentToken } from "../../comments.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Reads SQL's `--` and block comments, finding them where `SqlService` already does.
 */
@Injectable()
/* v8 ignore stop */
export class SqlCommentsService {
  // 🏗 Dependency Injection

  constructor(private readonly blockComments: BlockCommentsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads every `--` and block comment in order. */
  read(content: string): CommentToken[] {
    return this.blockComments.read(content, [SQL_LINE_COMMENT_PATTERN]);
  }
}
