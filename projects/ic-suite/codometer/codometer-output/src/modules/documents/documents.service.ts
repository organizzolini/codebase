import { readFile, writeFile } from "node:fs/promises";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import type { DocumentMarkers, EmitArguments } from "./documents.types";

/**
 * Puts a rendered report body where it was asked for.
 *
 * Wraps the body in its markers, then writes, splices, or prints it. Nothing here knows what a report measures. Posting to a forge is the caller's job.
 */
@Injectable()
export class DocumentsService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(DocumentsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Where a marker has a line to itself, spaces and tabs aside, so a name quoting one is passed over. */
  private findMarker(document: string, marker: string): number {
    let at = document.indexOf(marker);

    while (at !== -1) {
      const lead = document.slice(document.lastIndexOf("\n", at) + 1, at);
      const rest = document.slice(at + marker.length);
      if (/^[\t ]*$/.test(lead) && /^[\t ]*\r?(?:\n|$)/.test(rest)) break;
      at = document.indexOf(marker, at + 1);
    }

    return at;
  }

  /** Reads a document, treating an absent one as empty. */
  private async readDocument(documentPath: string): Promise<string> {
    try {
      const existing = await readFile(documentPath, "utf8");
      return existing.trimEnd();
    } catch {
      return "";
    }
  }

  // 🌎 Public Methods

  /**
   * Wraps a body in its markers, then writes it to the destination, which may be a file, a document, or standard output.
   */
  async emit(args: EmitArguments): Promise<void> {
    const { body, destination, label, markers, maximumCharacters } = args;
    const section = this.wrap(body, markers);

    if (maximumCharacters !== undefined && section.length > maximumCharacters) {
      this.logger.warn(
        "📝 Exceeded the character limit of a report",
        undefined,
        { label, length: section.length, maximumCharacters },
      );
    }

    if (destination.output !== undefined) {
      await writeFile(
        destination.output,
        args.isEmptyOutput === true ? "" : `${section}\n`,
        "utf8",
      );
      this.logger.info("📝 Wrote a report", undefined, {
        label,
        path: destination.output,
      });
    }

    if (destination.markdown !== undefined) {
      const document = await this.readDocument(destination.markdown);
      const spliced = this.splice(document, section, markers);
      await writeFile(destination.markdown, `${spliced}\n`, "utf8");
      this.logger.info("📝 Spliced a report", undefined, {
        label,
        path: destination.markdown,
      });
    }

    if (
      destination.output === undefined &&
      destination.markdown === undefined
    ) {
      process.stdout.write(`${section}\n`);
      this.logger.debug("🖨️ Printed the report to standard output", undefined, {
        label,
      });
    }
  }

  /**
   * Splices a section into a document, or appends it when the markers are
   * absent, and leaves the author's prose either side of it alone.
   */
  splice(document: string, section: string, markers: DocumentMarkers): string {
    const start = this.findMarker(document, markers.start);
    const before = (
      start === -1 ? document : document.slice(0, start)
    ).trimEnd();
    const end = this.findMarker(document, markers.end);
    const after =
      end === -1 ? "" : document.slice(end + markers.end.length).trimStart();

    return [before, section, after]
      .filter((part) => part.length > 0)
      .join("\n\n");
  }

  /** Wraps a rendered body in its markers. */
  wrap(body: string, markers: DocumentMarkers): string {
    return [markers.start, body, markers.end].join("\n");
  }
}
