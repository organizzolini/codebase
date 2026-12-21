import {
  closeSync,
  existsSync,
  ftruncateSync,
  mkdirSync,
  openSync,
  readFileSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { AnchorNotFoundError } from "../anchors/anchors.constants";
import { AnchorsService } from "../anchors/anchors.service";

import { JSON_INDENTATION } from "./delivery.constants";

import type {
  DeliverFileArguments,
  DeliverGraphOutputArguments,
} from "./delivery.types";
import type {
  MarkdownSectionArguments,
  ProjectRunResult,
  StaleExport,
  StaleExportDifference,
} from "@codependix/interface";

/**
 * Delivers a resolved graph export to whichever destinations it names. Every graph type shares
 * this path: a JSON file, an anchored or standalone Markdown file, or both.
 */
@Injectable()
export class DeliveryService {
  // 🏗 Dependency Injection

  constructor(private readonly anchorsService: AnchorsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Checks whether a named anchor block is current. A missing anchor is reported as stale,
   * not thrown.
   */
  private checkAnchoredMarkdown(args: {
    absoluteRoot: string;
    anchorName: string;
    content: string;
    path: string;
    staleExports: StaleExport[];
    stalePaths: string[];
  }): void {
    const resolvedPath = path.resolve(args.absoluteRoot, args.path);

    if (!existsSync(resolvedPath)) {
      throw new AnchorNotFoundError(args.anchorName, resolvedPath);
    }

    const fileContent = readFileSync(resolvedPath, "utf8");
    const anchorExists = this.anchorsService.hasAnchor({
      anchorName: args.anchorName,
      fileContent,
      filePath: resolvedPath,
    });

    if (!anchorExists) {
      args.stalePaths.push(args.path);
      args.staleExports.push({
        anchor: args.anchorName,
        difference: "graph",
        path: args.path,
      });
      return;
    }

    const checkResult = this.anchorsService.checkAnchor({
      anchorName: args.anchorName,
      fileContent,
      filePath: resolvedPath,
      freshContent: args.content,
    });

    if (!checkResult.isCurrent) {
      args.stalePaths.push(args.path);
      args.staleExports.push({
        anchor: args.anchorName,
        difference: this.classifyDifference(
          checkResult.currentContent,
          args.content,
          "markdown",
        ),
        path: args.path,
      });
    }
  }

  /** Classifies whether a difference is formatting or graph structure. */
  private classifyDifference(
    current: string,
    fresh: string,
    kind: "json" | "markdown",
  ): StaleExportDifference {
    if (kind === "json") {
      try {
        const currentParsed: unknown = JSON.parse(current);
        const freshParsed: unknown = JSON.parse(fresh);

        if (JSON.stringify(currentParsed) === JSON.stringify(freshParsed)) {
          return "formatting";
        }
      } catch {
        return "graph";
      }

      return "graph";
    }

    const normalizedCurrent = current.replaceAll(/\s+/gu, " ").trim();
    const normalizedFresh = fresh.replaceAll(/\s+/gu, " ").trim();

    if (normalizedCurrent === normalizedFresh && normalizedCurrent.length > 0) {
      return "formatting";
    }

    return "graph";
  }

  /** Delivers a JSON destination, recording it as stale if needed. */
  private deliverJson(args: {
    absoluteRoot: string;
    content: string;
    mode: DeliverFileArguments["mode"];
    path: string;
    staleExports: StaleExport[];
    stalePaths: string[];
  }): void {
    const resolvedPath = path.resolve(args.absoluteRoot, args.path);

    if (args.mode === "check") {
      const existingContent = this.readFileOrEmpty(resolvedPath);

      if (existingContent !== args.content) {
        args.stalePaths.push(args.path);
        args.staleExports.push({
          anchor: undefined,
          difference: this.classifyDifference(
            existingContent,
            args.content,
            "json",
          ),
          path: args.path,
        });
      }
      return;
    }

    mkdirSync(path.dirname(resolvedPath), { recursive: true });
    writeFileSync(resolvedPath, args.content, "utf8");
  }

  /** Delivers a Markdown destination, recording it as stale if needed. */
  private deliverMarkdown(args: {
    absoluteRoot: string;
    anchor: string | undefined;
    content: string;
    markdownSection: MarkdownSectionArguments | undefined;
    mode: DeliverFileArguments["mode"];
    path: string;
    staleExports: StaleExport[];
    stalePaths: string[];
  }): void {
    if (args.anchor === undefined) {
      const resolvedPath = path.resolve(args.absoluteRoot, args.path);
      const expectedContent = `${args.content}\n`;

      if (args.mode === "check") {
        const existingContent = this.readFileOrEmpty(resolvedPath);

        if (existingContent !== expectedContent) {
          args.stalePaths.push(args.path);
          args.staleExports.push({
            anchor: undefined,
            difference: this.classifyDifference(
              existingContent,
              expectedContent,
              "markdown",
            ),
            path: args.path,
          });
        }
        return;
      }

      mkdirSync(path.dirname(resolvedPath), { recursive: true });
      writeFileSync(resolvedPath, expectedContent, "utf8");
      return;
    }

    if (args.mode === "check") {
      this.checkAnchoredMarkdown({
        absoluteRoot: args.absoluteRoot,
        anchorName: args.anchor,
        content: args.content,
        path: args.path,
        staleExports: args.staleExports,
        stalePaths: args.stalePaths,
      });
      return;
    }

    this.writeAnchoredMarkdown({
      absoluteRoot: args.absoluteRoot,
      anchorName: args.anchor,
      content: args.content,
      markdownSection: args.markdownSection,
      path: args.path,
    });
  }

  /** Opens a report for reading and writing, creating it only when given a section. */
  private openAnchoredMarkdown(args: {
    anchorName: string;
    markdownSection: MarkdownSectionArguments | undefined;
    resolvedPath: string;
  }): number {
    // Opening first, with no existence check before it, leaves nothing to swap.
    try {
      return openSync(args.resolvedPath, "r+");
    } catch (error) {
      const isMissing =
        error instanceof Error && "code" in error && error.code === "ENOENT";
      if (!isMissing) throw error;
    }

    if (args.markdownSection === undefined) {
      throw new AnchorNotFoundError(args.anchorName, args.resolvedPath);
    }

    mkdirSync(path.dirname(args.resolvedPath), { recursive: true });
    return openSync(args.resolvedPath, "wx+");
  }

  /** Replaces the whole content of an open file. */
  private overwriteDescriptor(descriptor: number, content: string): void {
    ftruncateSync(descriptor, 0);
    writeSync(descriptor, content, 0, "utf8");
  }

  /** Reads a file's content, or an empty string when it does not exist yet. */
  private readFileOrEmpty(filePath: string): string {
    try {
      return readFileSync(filePath, "utf8");
    } catch {
      return "";
    }
  }

  /**
   * Resolves the JSON destination for a graph output, or `undefined` when the target does not
   * touch JSON or no JSON was rendered.
   */
  private resolveJsonDelivery(
    args: DeliverGraphOutputArguments,
  ): undefined | { content: string; path: string } {
    const { jsonContent, resolvedOutput } = args;
    const touchesJson =
      resolvedOutput.target === "both" || resolvedOutput.target === "json";

    if (!touchesJson || resolvedOutput.json === undefined) return undefined;
    if (jsonContent === undefined) return undefined;

    return { content: jsonContent, path: resolvedOutput.json.path };
  }

  /**
   * Resolves the Markdown destination for a graph output, or `undefined` when the target does not
   * touch Markdown or no diagram was rendered.
   */
  private resolveMarkdownDelivery(args: DeliverGraphOutputArguments):
    | undefined
    | {
        anchor: string | undefined;
        content: string;
        path: string;
      } {
    const { markdownContent, resolvedOutput } = args;
    const touchesMarkdown =
      resolvedOutput.target === "both" || resolvedOutput.target === "markdown";

    if (!touchesMarkdown || resolvedOutput.markdown === undefined) {
      return undefined;
    }
    if (markdownContent === undefined) return undefined;

    return {
      anchor: resolvedOutput.markdown.anchor,
      content: markdownContent,
      path: resolvedOutput.markdown.path,
    };
  }

  /** Reads an open file, then rewrites its anchor block, or adds the section when the anchor is absent. */
  private spliceAnchorThroughDescriptor(args: {
    anchorName: string;
    content: string;
    descriptor: number;
    markdownSection: MarkdownSectionArguments | undefined;
    resolvedPath: string;
  }): void {
    const fileContent = readFileSync(args.descriptor, "utf8");
    const anchorExists = this.anchorsService.hasAnchor({
      anchorName: args.anchorName,
      fileContent,
      filePath: args.resolvedPath,
    });

    if (!anchorExists) {
      this.writeAutoCreatedAnchorSection({ ...args, fileContent });
      return;
    }

    const updated = this.anchorsService.replaceAnchorContent({
      anchorName: args.anchorName,
      fileContent,
      filePath: args.resolvedPath,
      newContent: args.content,
    });

    if (updated !== fileContent) {
      this.overwriteDescriptor(args.descriptor, updated);
    }
  }

  /** Splices content into a named anchor block on write. */
  private writeAnchoredMarkdown(args: {
    absoluteRoot: string;
    anchorName: string;
    content: string;
    markdownSection: MarkdownSectionArguments | undefined;
    path: string;
  }): void {
    const resolvedPath = path.resolve(args.absoluteRoot, args.path);

    const descriptor = this.openAnchoredMarkdown({
      anchorName: args.anchorName,
      markdownSection: args.markdownSection,
      resolvedPath,
    });

    try {
      this.spliceAnchorThroughDescriptor({
        anchorName: args.anchorName,
        content: args.content,
        descriptor,
        markdownSection: args.markdownSection,
        resolvedPath,
      });
    } finally {
      closeSync(descriptor);
    }
  }

  /**
   * Auto-creates a missing anchor's section and writes it. Throws when no `markdownSection` was supplied.
   */
  private writeAutoCreatedAnchorSection(args: {
    anchorName: string;
    content: string;
    descriptor: number;
    fileContent: string;
    markdownSection: MarkdownSectionArguments | undefined;
    resolvedPath: string;
  }): boolean {
    if (args.markdownSection === undefined) {
      throw new AnchorNotFoundError(args.anchorName, args.resolvedPath);
    }

    const updated = this.anchorsService.insertAnchorSection({
      anchorName: args.anchorName,
      content: args.content,
      fileContent: args.fileContent,
      introLine: args.markdownSection.introLine,
      subheading: args.markdownSection.subheading,
    });

    this.overwriteDescriptor(args.descriptor, updated);

    return true;
  }

  // 🌎 Public Methods

  /**
   * Delivers whichever destinations a resolved graph output names. Content is read only when the
   * target touches that destination.
   */
  deliverGraphOutput(args: DeliverGraphOutputArguments): ProjectRunResult {
    const { markdownSection, mode, project } = args;
    const staleExports: StaleExport[] = [];
    const stalePaths: string[] = [];
    const jsonDelivery = this.resolveJsonDelivery(args);
    const markdownDelivery = this.resolveMarkdownDelivery(args);

    if (jsonDelivery !== undefined) {
      this.deliverJson({
        absoluteRoot: project.absoluteRoot,
        content: jsonDelivery.content,
        mode,
        path: jsonDelivery.path,
        staleExports,
        stalePaths,
      });
    }

    if (markdownDelivery !== undefined) {
      this.deliverMarkdown({
        absoluteRoot: project.absoluteRoot,
        anchor: markdownDelivery.anchor,
        content: markdownDelivery.content,
        markdownSection,
        mode,
        path: markdownDelivery.path,
        staleExports,
        stalePaths,
      });
    }

    return {
      isCurrent: stalePaths.length === 0,
      projectName: project.name,
      staleExports,
      stalePaths,
    };
  }

  /** Renders an export as JSON the same way every run of codependix would. */
  renderJson(exportedGraph: unknown): string {
    return `${JSON.stringify(exportedGraph, null, JSON_INDENTATION)}\n`;
  }
}
