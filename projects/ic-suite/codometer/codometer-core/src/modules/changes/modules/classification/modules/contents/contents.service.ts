import { lstatSync, readFileSync, readlinkSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SyntaxService } from "../../../../../syntax/syntax.service";

import type { ChangeItem } from "../../../items/items.types";
import type { CodeArguments, Span } from "./contents.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says what the code of a file or of a declaration is, so two sides compare by what they say.
 */
@Injectable()
/* v8 ignore stop */
export class ContentsService {
  // 🏗 Dependency Injection

  constructor(private readonly syntax: SyntaxService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A file's bytes, or where a link points. A link is never followed. */
  private read(
    directory: string,
    filePath: string,
  ): Buffer | string | undefined {
    const location = path.join(directory, filePath);
    const stats = lstatSync(location, { throwIfNoEntry: false });

    if (stats?.isSymbolicLink()) {
      return `link to ${readlinkSync(location)}`;
    }

    return stats?.isFile() ? readFileSync(location) : undefined;
  }

  /** A source without the given spans. */
  private withoutSpans(source: string, spans: Span[]): string {
    let kept = "";
    let offset = 0;

    for (const { end, start } of spans.toSorted((a, b) => a.start - b.start)) {
      kept += source.slice(offset, start);
      offset = Math.max(offset, end);
    }

    return kept + source.slice(offset);
  }

  // 🌎 Public Methods

  /**
   * A file's code: blank lines and line ends dropped. A link or binary file is compared whole, and anything else, such as a submodule, is `undefined`.
   */
  code({
    declarations,
    directory,
    dropImports,
    path: filePath,
  }: CodeArguments): string | undefined {
    if (filePath === undefined) {
      return undefined;
    }

    const found = this.read(directory, filePath);

    if (typeof found !== "object") {
      return found;
    }

    const spans = declarations.flatMap(({ path: declaring, span }) =>
      declaring === filePath && span ? [span] : [],
    );

    // A script holding declarations parsed, so it is text whatever its bytes.
    if (spans.length === 0 && found.includes(0)) {
      return found.toString("base64");
    }

    const source = found.toString("utf8");
    const imports = dropImports ? this.syntax.importsOf(filePath, source) : [];

    return this.withoutSpans(source, [...spans, ...imports])
      .split("\n")
      .map((line) => line.trimEnd())
      .filter((line) => line !== "")
      .join("\n");
  }

  /** A declaration's code, indentation aside, since moving it re-indents it. */
  declaration(
    directory: string,
    { path: filePath, span }: ChangeItem,
  ): string | undefined {
    return this.read(directory, filePath)
      ?.toString("utf8")
      .slice(span?.start, span?.end)
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line !== "")
      .join("\n");
  }
}
