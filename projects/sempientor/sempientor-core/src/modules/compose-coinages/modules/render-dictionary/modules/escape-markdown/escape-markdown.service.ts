import { Injectable } from "@nestjs/common";

/**
 * Escapes text for the Markdown the reports are written in.
 */
@Injectable()
export class EscapeMarkdownService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table, link or tag. */
  public escapeMarkdown(text: string): string {
    const line = text.replaceAll(/\s+/gu, " ").trim();

    return line
      .replaceAll(/[\\`*_[\]<>|~&]/gu, String.raw`\$&`)
      .replaceAll("://", String.raw`:\//`)
      .replace(/^(#+|[-+>])/u, String.raw`\$1`)
      .replace(/^(\d+)([.)])/u, String.raw`$1\$2`);
  }
}
