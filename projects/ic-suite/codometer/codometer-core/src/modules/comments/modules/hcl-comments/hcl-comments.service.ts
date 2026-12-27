import { Injectable } from "@nestjs/common";

import {
  HCL_HASH_LINE_COMMENT_PATTERN,
  HCL_SLASH_LINE_COMMENT_PATTERN,
} from "../../comments.constants";
import { BlockCommentsService } from "../block-comments/block-comments.service";

import type { CommentToken } from "../../comments.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Reads HCL's `#`, `//`, and block comments, the only language here with three comment forms.
 */
@Injectable()
/* v8 ignore stop */
export class HclCommentsService {
  // 🏗 Dependency Injection

  constructor(private readonly blockComments: BlockCommentsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads every `#`, `//`, and block comment in order. */
  read(content: string): CommentToken[] {
    return this.blockComments.read(content, [
      HCL_HASH_LINE_COMMENT_PATTERN,
      HCL_SLASH_LINE_COMMENT_PATTERN,
    ]);
  }
}
