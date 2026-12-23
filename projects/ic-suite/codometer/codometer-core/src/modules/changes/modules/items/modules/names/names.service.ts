import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SyntaxService } from "../../../../../syntax/syntax.service";

import type {
  SyntaxMatch,
  SyntaxNode,
  SyntaxTree,
} from "../../../../../syntax/syntax.types";
import type { NameArguments } from "./names.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says what readers call an item.
 */
@Injectable()
/* v8 ignore stop */
export class NamesService {
  // 🏗 Dependency Injection

  constructor(private readonly syntax: SyntaxService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A declaration's `id`, `key` or `callee`, or a block's labels. */
  private identifierOf(node: SyntaxNode): string | undefined {
    if (node.type === "Block") {
      return "labels" in node ? node.labels.join(".") : undefined;
    }

    if (node.type === "Attribute") {
      return "name" in node && typeof node.name === "string"
        ? node.name
        : undefined;
    }

    const named: unknown =
      ("id" in node && node.id) ||
      ("key" in node && node.key) ||
      ("callee" in node && node.callee);

    return this.isNode(named) ? this.syntax.readValue(named) : undefined;
  }

  /** Whether a property of a node is itself a node. */
  private isNode(value: unknown): value is SyntaxNode {
    return typeof value === "object" && value !== null && "type" in value;
  }

  /** The name the type's `from` points at. */
  private nameFromSource({
    folder,
    match,
    path: filePath,
    type,
  }: NameArguments): string | undefined {
    if (type.from === "folder") {
      return folder === "." ? undefined : path.posix.basename(folder);
    }

    if (type.from === "declaration" && match !== undefined) {
      return this.identifierOf(match.node);
    }

    return path.posix.basename(filePath);
  }

  /** The prefix in front of an item, else the first in its file. */
  private prefixOf(
    tree: SyntaxTree,
    selector: string,
    match: SyntaxMatch | undefined,
  ): string | undefined {
    const found = this.syntax
      .query(tree, selector)
      .filter(({ node }) => this.syntax.readValue(node) !== undefined);
    const end = match?.end ?? 0;
    const nearest = found.findLast(({ start }) => start < end) ?? found[0];

    return nearest && this.syntax.readValue(nearest.node);
  }

  /** The first value a selector finds inside the item. */
  private selectedName({
    match,
    tree,
    type,
  }: NameArguments): string | undefined {
    if (tree === undefined) {
      return undefined;
    }

    for (const selector of type.selectors) {
      for (const { node } of this.syntax.query(tree, selector, match)) {
        const value = this.syntax.readValue(node);

        if (value) {
          return value;
        }
      }
    }

    return undefined;
  }

  // 🌎 Public Methods

  /** A selected value, else what `from` says, else the file's name. */
  name(item: NameArguments): string {
    const { match, tree, type } = item;
    const found =
      this.selectedName(item) ||
      this.nameFromSource(item) ||
      path.posix.basename(item.path);
    const suffix = type.trimSuffix ?? "";
    const trimmed =
      found.endsWith(suffix) && found !== suffix
        ? found.slice(0, found.length - suffix.length)
        : found;
    const prefix =
      tree && type.prefix && this.prefixOf(tree, type.prefix, match);

    return prefix ? `${prefix}.${trimmed}` : trimmed;
  }
}
