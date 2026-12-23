import { lstatSync, readFileSync, readlinkSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SyntaxService } from "../../../../../syntax/syntax.service";

import type { SyntaxMatch } from "../../../../../syntax/syntax.types";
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

  /**
   * The local names a source's imports bring in, sorted. One that brings in none counts by the base name of what it runs.
   */
  private importedNames(source: string, imports: SyntaxMatch[]): string[] {
    const names: string[] = [];

    for (const { node } of imports) {
      const specifiers = "specifiers" in node ? node.specifiers : [];
      const bound =
        "id" in node && node.id
          ? [node.id]
          : specifiers.map(({ local }) => local);

      for (const { end, start } of bound) {
        names.push(source.slice(start, end));
      }

      if (bound.length === 0 && "source" in node && node.source) {
        // The quotes around what it runs are left off.
        const run = source.slice(node.source.start + 1, node.source.end - 1);
        names.push(`runs ${path.basename(run)}`);
      }
    }

    return names.toSorted();
  }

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
    imports,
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
    const taken =
      imports === "keep" ? [] : this.syntax.importsOf(filePath, source);
    const names = imports === "names" ? this.importedNames(source, taken) : [];

    return [
      ...this.withoutSpans(source, [...spans, ...taken]).split("\n"),
      ...names,
    ]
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

  /**
   * Whether two files hold the same code. Imports are parsed only when the text itself differs, which spares every plain move.
   */
  isSame(
    before: Omit<CodeArguments, "imports">,
    after: Omit<CodeArguments, "imports">,
    imports: "keep" | "names",
  ): boolean {
    const written = this.code({ ...before, imports: "keep" });

    if (written === undefined) {
      return false;
    }

    return (
      written === this.code({ ...after, imports: "keep" }) ||
      (imports === "names" &&
        this.code({ ...before, imports }) === this.code({ ...after, imports }))
    );
  }
}
