import fs from "node:fs";
import path from "node:path";

import { MissingTemplateError } from "@conformetry/interface";
import { Injectable } from "@nestjs/common";

import { RenderingService } from "../rendering/rendering.service";

import type { Substitutions } from "../rendering/rendering.types";
import type {
  PreparedValidationDocument,
  TemplateDefinition,
  TemplateTree,
} from "./template-discovery.types";
import type { ConformetryConfiguration } from "@conformetry/interface";

/**
 * Reads template folders and maps their files onto instance files.
 *
 * A template's tree is laid over the instance path verbatim, so a template creates a folder by containing it.
 * Rendering goes through `RenderingService` so validation substitutes exactly as generation did.
 */
@Injectable()
export class TemplateDiscoveryService {
  // 🏗 Dependency Injection

  constructor(private readonly renderingService: RenderingService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Lists every file under a directory, recursively and sorted. */
  private collectFilePaths(directoryPath: string): string[] {
    if (!fs.existsSync(directoryPath)) {
      return [];
    }

    const filePaths: string[] = [];
    const pendingDirectoryPaths = [directoryPath];

    while (pendingDirectoryPaths.length > 0) {
      const currentDirectoryPath = pendingDirectoryPaths.pop();

      if (currentDirectoryPath === undefined) {
        continue;
      }

      for (const entry of fs.readdirSync(currentDirectoryPath, {
        withFileTypes: true,
      })) {
        const entryPath = path.join(currentDirectoryPath, entry.name);

        if (entry.isDirectory()) {
          pendingDirectoryPaths.push(entryPath);
        } else if (entry.isFile()) {
          filePaths.push(entryPath);
        }
      }
    }

    return filePaths.toSorted();
  }

  /** Every placeholder a template's file contents and paths interpolate. */
  private collectPlaceholderNames(args: {
    directoryPath: string;
    filePaths: string[];
  }): string[] {
    return [
      ...new Set(
        args.filePaths.flatMap((filePath) => {
          return [
            path.relative(args.directoryPath, filePath),
            fs.readFileSync(filePath, "utf8"),
          ].flatMap((template) => {
            return this.renderingService.collectInterpolatedNames(template);
          });
        }),
      ),
    ];
  }

  /**
   * Finds a template tree's files in a folder, every placeholder supplied. A missing folder ends
   * its branch, so most templates cost one look.
   */
  private walkTemplateTree(args: {
    folder: string;
    substitutions: Substitutions;
    tree: TemplateTree;
  }): string[] {
    return [...args.tree].flatMap(([templateName, subtree]) => {
      const isSupplied = this.renderingService
        .collectInterpolatedNames(templateName)
        .every((name) => Object.hasOwn(args.substitutions, name));

      if (!isSupplied) return [];

      const entry = path.join(
        args.folder,
        this.renderingService.renderPath({
          substitutions: args.substitutions,
          templatePath: templateName,
        }),
      );

      const found = fs.statSync(entry, { throwIfNoEntry: false });

      if (found?.isFile() === true) return [entry];

      return found === undefined
        ? []
        : this.walkTemplateTree({ ...args, folder: entry, tree: subtree });
    });
  }

  // 🌎 Public Methods

  /**
   * Fails when a generator's template folder is missing.
   *
   * Reading a missing folder gives no files rather than an error, so this catches it first.
   */
  public assertTemplatesExist(args: {
    configuration: ConformetryConfiguration;
    workingDirectory: string;
  }): void {
    for (const generator of args.configuration.generators) {
      if (
        !fs.existsSync(
          path.resolve(args.workingDirectory, generator.templatePath),
        )
      ) {
        throw new MissingTemplateError({
          generatorName: generator.name,
          templatePath: generator.templatePath,
        });
      }
    }
  }

  /** Merges the paths of the templates into one tree, so a name they share is looked for once. */
  public buildTemplateTree(
    templates: readonly TemplateDefinition[],
  ): TemplateTree {
    const tree: TemplateTree = new Map();

    for (const { directoryPath, filePaths } of templates) {
      for (const filePath of filePaths) {
        let branch = tree;

        for (const name of path
          .relative(directoryPath, filePath)
          .split(path.sep)) {
          const next: TemplateTree = branch.get(name) ?? new Map();

          branch.set(name, next);
          branch = next;
        }
      }
    }

    return tree;
  }

  /**
   * Reads one template folder.
   *
   * The folder is the whole definition — nothing but the files it contains is
   * needed to validate against it.
   */
  public collectTemplate(args: {
    name: string;
    templatePath: string;
    threshold?: number | undefined;
  }): TemplateDefinition {
    const filePaths = this.collectFilePaths(args.templatePath);

    return {
      directoryPath: args.templatePath,
      filePaths,
      name: args.name,
      placeholderNames: this.collectPlaceholderNames({
        directoryPath: args.templatePath,
        filePaths,
      }),
      ...(args.threshold === undefined ? {} : { threshold: args.threshold }),
    };
  }

  /**
   * Reads every configured generator's template folder, resolving each path once.
   */
  public collectTemplates(args: {
    configuration: ConformetryConfiguration;
    workingDirectory: string;
  }): TemplateDefinition[] {
    return args.configuration.generators.map((generator) => {
      return this.collectTemplate({
        name: generator.name,
        templatePath: path.resolve(
          args.workingDirectory,
          generator.templatePath,
        ),
        threshold: generator.threshold,
      });
    });
  }

  /**
   * Counts how many of a template's files the instance path already has.
   *
   * A file scope limits the count to the files it lists.
   */
  public countMatchingFiles(args: {
    fileScope?: string[] | undefined;
    instancePath: string;
    substitutions: Substitutions;
    template: TemplateDefinition;
  }): number {
    const scope =
      args.fileScope === undefined ? undefined : new Set(args.fileScope);

    return args.template.filePaths.filter((templateFilePath) => {
      const instanceFilePath = this.resolveInstanceFilePath({
        instancePath: args.instancePath,
        substitutions: args.substitutions,
        templateDirectoryPath: args.template.directoryPath,
        templateFilePath,
      });

      if (scope !== undefined && !scope.has(instanceFilePath)) {
        return false;
      }

      return fs.existsSync(instanceFilePath);
    }).length;
  }

  /** The files an instance has that any template of the tree describes, the only ones a validation reads. */
  public findDescribedFiles(args: {
    instancePath: string;
    substitutions: Substitutions;
    tree: TemplateTree;
  }): string[] {
    return this.walkTemplateTree({
      folder: args.instancePath,
      substitutions: args.substitutions,
      tree: args.tree,
    });
  }

  /**
   * Pairs one template file with its instance, rendering the template.
   *
   * Returns `undefined` when the instance is missing, which the file-existence pass reports instead.
   */
  public prepareDocument(args: {
    instancePath: string;
    substitutions: Substitutions;
    templateDirectoryPath: string;
    templateFilePath: string;
  }): PreparedValidationDocument | undefined {
    const instanceFilePath = this.resolveInstanceFilePath(args);

    if (!fs.existsSync(instanceFilePath)) {
      return undefined;
    }

    return {
      filename: path.basename(instanceFilePath),
      instance: fs.readFileSync(instanceFilePath, "utf8"),
      instanceFilePath,
      renderedTemplate: this.renderingService.renderContent({
        subject: args.templateFilePath,
        substitutions: args.substitutions,
        templateContent: fs.readFileSync(args.templateFilePath, "utf8"),
      }),
      templateFilePath: args.templateFilePath,
    };
  }

  /** Whether any of a template's paths or contents holds the text once rendered. */
  public rendersText(args: {
    substitutions: Substitutions;
    template: TemplateDefinition;
    text: string;
  }): boolean {
    const { substitutions, template, text } = args;

    return template.filePaths.some((filePath) => {
      return (
        this.renderingService
          .renderPath({
            subject: filePath,
            substitutions,
            templatePath: path.relative(template.directoryPath, filePath),
          })
          .includes(text) ||
        this.renderingService
          .renderContent({
            subject: filePath,
            substitutions,
            templateContent: fs.readFileSync(filePath, "utf8"),
          })
          .includes(text)
      );
    });
  }

  /** Maps a template file path to the instance file path it governs. */
  public resolveInstanceFilePath(args: {
    instancePath: string;
    substitutions: Substitutions;
    templateDirectoryPath: string;
    templateFilePath: string;
  }): string {
    return path.join(
      args.instancePath,
      this.renderingService.renderPath({
        subject: args.templateFilePath,
        substitutions: args.substitutions,
        templatePath: path.relative(
          args.templateDirectoryPath,
          args.templateFilePath,
        ),
      }),
    );
  }
}
