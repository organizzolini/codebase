import { Injectable } from "@nestjs/common";

import { HclSyntaxService } from "./modules/hcl-syntax/hcl-syntax.service";

import type { HclFile } from "./modules/hcl-syntax/hcl-syntax.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * The one place a source becomes a tree, whatever its language.
 */
@Injectable()
/* v8 ignore stop */
export class SyntaxService {
  // 🏗 Dependency Injection

  constructor(private readonly hclSyntax: HclSyntaxService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The tree of an HCL source. Throws `HclSyntaxError` naming the line. */
  parseHcl(source: string): HclFile {
    return this.hclSyntax.parse(source);
  }
}
