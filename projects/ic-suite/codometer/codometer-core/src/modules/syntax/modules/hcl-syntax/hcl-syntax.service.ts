import { Injectable } from "@nestjs/common";

import {
  HCL_BRACKET_CLOSERS,
  HCL_CLOSING_BRACKETS,
  HCL_STRING_PART_PATTERN,
  HCL_TEMPLATE_PART_PATTERN,
  HCL_TOKEN_KINDS,
  HCL_TOKEN_PATTERN,
  HclSyntaxError,
} from "./hcl-syntax.constants";

import type { HclFile, HclParseState, HclToken } from "./hcl-syntax.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Parses HCL into a tree of blocks and attributes. A value is skipped, not parsed: only where it ends matters.
 */
@Injectable()
/* v8 ignore stop */
export class HclSyntaxService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Closes the innermost block at its `}`. */
  private closeBlock(state: HclParseState, token: HclToken): void {
    this.refuseUnfinishedStatement(state);
    const block = state.open.pop();

    if (block?.type !== "Block") {
      throw new HclSyntaxError("Unexpected }", state.source, token.start);
    }

    block.end = token.end;
  }

  /** Reads a token of a value, which ends with its line or block. */
  private consumeToken(state: HclParseState, token: HclToken): void {
    const { attribute } = state;

    if (
      attribute === undefined ||
      (attribute.closers.length === 0 &&
        (token.text === "\n" || token.text === "}"))
    ) {
      state.attribute = undefined;
      this.readStatement(state, token);
      return;
    }

    this.trackBracket(state, attribute.closers, token);

    if (token.text !== "\n") {
      attribute.node.end = token.end;
    }
  }

  /** Refuses a source that ends inside a value or a block. */
  private finish(state: HclParseState): void {
    const { attribute, open, source } = state;

    if (attribute !== undefined && attribute.closers.length > 0) {
      const { start } = attribute.node;
      throw new HclSyntaxError("Unclosed bracket", source, start);
    }

    this.refuseUnfinishedStatement(state);
    const block = open.at(-1);

    if (block?.type === "Block") {
      throw new HclSyntaxError("Unclosed block", source, block.start);
    }
  }

  /** Opens a block, named by the words and strings before its `{`. */
  private openBlock(state: HclParseState, token: HclToken): void {
    const [kind, ...labels] = state.head;

    if (kind?.kind !== "word") {
      throw new HclSyntaxError("Unexpected {", state.source, token.start);
    }

    const block = {
      body: [],
      end: token.end,
      kind: kind.text,
      labels: labels.map(({ text }) => text.replaceAll(/^"|"$/g, "")),
      start: kind.start,
      type: "Block" as const,
    };
    state.open.at(-1)?.body.push(block);
    state.open.push(block);
    state.head = [];
  }

  /** Reads a token of a statement: its head, or what follows it. */
  private readStatement(state: HclParseState, token: HclToken): void {
    if (token.kind === "word" || token.kind === "string") {
      state.head.push(token);
    } else
      switch (token.text) {
        case "\n": {
          this.refuseUnfinishedStatement(state);

          break;
        }
        case "=": {
          this.startAttribute(state, token);

          break;
        }
        case "{": {
          this.openBlock(state, token);

          break;
        }
        case "}": {
          this.closeBlock(state, token);

          break;
        }
        default: {
          const problem = `Unexpected ${token.text}`;
          throw new HclSyntaxError(problem, state.source, token.start);
        }
      }
  }

  /** The offset past the string opening at `start`, templates included. */
  private readString(source: string, start: number): number {
    const nesting = ['"'];
    let offset = start + 1;

    while (nesting.length > 0) {
      offset = this.readStringPart(source, offset, nesting);

      if (offset < 0) {
        throw new HclSyntaxError("Unterminated string", source, start);
      }
    }

    return offset;
  }

  /** Reads one piece of a string; `-1` when the source cannot go on. */
  private readStringPart(
    source: string,
    offset: number,
    nesting: string[],
  ): number {
    const pattern =
      nesting.at(-1) === '"'
        ? HCL_STRING_PART_PATTERN
        : HCL_TEMPLATE_PART_PATTERN;
    pattern.lastIndex = offset;
    const match = pattern.exec(source);

    if (match?.groups === undefined || match.groups["newline"] !== undefined) {
      return -1;
    }

    const { close, open, quote } = match.groups;

    if (close !== undefined) {
      nesting.pop();
    } else if (quote !== undefined) {
      nesting.push('"');
    } else if (open !== undefined) {
      nesting.push("{");
    }

    return pattern.lastIndex;
  }

  /** The token at `start`, or where the spaces or comment there end. */
  private readToken(source: string, start: number): HclToken | number {
    HCL_TOKEN_PATTERN.lastIndex = start;
    const groups = HCL_TOKEN_PATTERN.exec(source)?.groups ?? {};
    const end = HCL_TOKEN_PATTERN.lastIndex;

    if (groups["unterminated"] !== undefined) {
      const problem = "Unterminated comment or heredoc";
      throw new HclSyntaxError(problem, source, start);
    }

    if (groups["quote"] !== undefined) {
      const close = this.readString(source, start);
      const text = source.slice(start, close);
      return { end: close, kind: "string", start, text };
    }

    const kind = HCL_TOKEN_KINDS.find((name) => groups[name] !== undefined);

    return kind === undefined
      ? end
      : { end, kind, start, text: source.slice(start, end) };
  }

  /** Refuses a line that stops before saying what it declares. */
  private refuseUnfinishedStatement({ head, source }: HclParseState): void {
    const [first] = head;

    if (first !== undefined) {
      throw new HclSyntaxError("Expected = or {", source, first.start);
    }
  }

  /** Starts the attribute an `=` assigns. */
  private startAttribute(state: HclParseState, token: HclToken): void {
    const [name, ...rest] = state.head;

    if (name?.kind !== "word" || rest.length > 0) {
      throw new HclSyntaxError("Unexpected =", state.source, token.start);
    }

    const node = {
      end: token.end,
      name: name.text,
      start: name.start,
      type: "Attribute" as const,
    };
    state.open.at(-1)?.body.push(node);
    state.attribute = { closers: [], node };
    state.head = [];
  }

  /** Splits a source into tokens, dropping spaces and comments. */
  private tokenize(source: string): HclToken[] {
    const tokens: HclToken[] = [];
    let start = 0;

    while (start < source.length) {
      const token = this.readToken(source, start);

      if (typeof token === "number") {
        start = token;
      } else {
        tokens.push(token);
        start = token.end;
      }
    }

    return tokens;
  }

  /** Holds each bracket of a value to the closer it opened. */
  private trackBracket(
    { source }: HclParseState,
    closers: string[],
    { start, text }: HclToken,
  ): void {
    const closer = HCL_BRACKET_CLOSERS.get(text);

    if (closer !== undefined) {
      closers.push(closer);
    } else if (HCL_CLOSING_BRACKETS.has(text) && closers.pop() !== text) {
      throw new HclSyntaxError(`Unexpected ${text}`, source, start);
    }
  }

  // 🌎 Public Methods

  /** The tree of a source. Throws `HclSyntaxError` naming the line. */
  parse(source: string): HclFile {
    const file: HclFile = {
      body: [],
      end: source.length,
      start: 0,
      type: "File",
    };
    const state: HclParseState = {
      attribute: undefined,
      head: [],
      open: [file],
      source,
    };

    for (const token of this.tokenize(source)) {
      this.consumeToken(state, token);
    }

    this.finish(state);

    return file;
  }
}
