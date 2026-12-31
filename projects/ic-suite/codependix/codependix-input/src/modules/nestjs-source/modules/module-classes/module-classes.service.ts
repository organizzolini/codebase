import path from "node:path";

import { Injectable } from "@nestjs/common";

import { NestjsSourceService } from "../../nestjs-source.service";

import type { ImportFile } from "../../../typescript/typescript.types";
import type { ModuleSource } from "../../nestjs-source.types";
import type { Type } from "@nestjs/common";

/** Imports the module classes of a project, each with the file that declares it. */
@Injectable()
export class ModuleClassesService {
  // 🏗 Dependency Injection

  constructor(private readonly nestjsSourceService: NestjsSourceService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The classes a file exports, by name. */
  private async importClasses(
    fileName: string,
    importFile: ImportFile,
  ): Promise<Map<string, Type<unknown>>> {
    return new Map(
      Object.entries(await importFile(fileName)).filter(
        (entry): entry is [string, Type<unknown>] =>
          typeof entry[1] === "function",
      ),
    );
  }

  // 🌎 Public Methods

  /** Each module class a project exports, with its declaring file's path from the project's folder. */
  public async listModuleClasses(
    project: ModuleSource,
    importFile: ImportFile,
  ): Promise<Map<Type<unknown>, string>> {
    const declaringFiles = new Map<Type<unknown>, string>();

    // One file at a time: modules that share an import, as a container's
    // modules usually do, must not race to evaluate it. A shared file
    // evaluated twice yields two classes of one name, and the container then
    // counts one more module than the project defines.
    for (const {
      fileName,
      isModuleFile,
      moduleNames,
    } of this.nestjsSourceService.listModuleFiles(project)) {
      const relativePath = path
        .relative(project.absoluteRoot, fileName)
        .replaceAll("\\", "/");

      for (const [key, exported] of await this.importClasses(
        fileName,
        importFile,
      )) {
        if (
          (isModuleFile && key.endsWith("Module")) ||
          moduleNames.includes(key) ||
          moduleNames.includes(exported.name)
        ) {
          declaringFiles.set(exported, relativePath);
        }
      }
    }

    return declaringFiles;
  }

  /** The class a project's root module file exports by the configured name. */
  public async loadRootModule(
    rootModuleFile: string,
    rootModuleExport: string,
    importFile: ImportFile,
  ): Promise<Type<unknown>> {
    const loaded = await this.importClasses(rootModuleFile, importFile);
    const rootModule = loaded.get(rootModuleExport);

    if (rootModule === undefined) {
      throw new TypeError(
        `Expected ${rootModuleFile} to export a ${rootModuleExport} class`,
      );
    }

    return rootModule;
  }
}
