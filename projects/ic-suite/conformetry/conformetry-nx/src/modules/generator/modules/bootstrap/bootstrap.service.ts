import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { NX_CONFIGURATION_FILENAME } from "../../../options/options.constants";
import { OptionsService } from "../../../options/options.service";
import { ProjectsService } from "../../../plugin/modules/projects/projects.service";
import {
  DEFAULT_OUTPUT_PATH,
  DEFAULT_PACKAGE_NAME,
} from "../../generator.constants";
import { GeneratorService } from "../../generator.service";

import type { EmittedFile } from "../../generator.types";

/** Puts the derived generator plugin where Nx looks for it. */
@Injectable()
export class BootstrapService {
  // 🏗 Dependency Injection

  constructor(
    private readonly generatorService: GeneratorService,
    private readonly optionsService: OptionsService,
    private readonly projectsService: ProjectsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Asks the generator service for every file the plugin consists of.
   *
   * Reads the configuration path and the workspace's projects first, since
   * `postinstall` hands over nothing else.
   */
  private async emitPluginFiles(workspaceRoot: string): Promise<EmittedFile[]> {
    return await this.generatorService.emitPlugin({
      // Taken from the workspace's own plugin registration rather than assumed:
      // this runs from a `postinstall`, where Nx passes nothing.
      configurationPath: path.resolve(
        workspaceRoot,
        this.optionsService.resolveConfigurationPath({
          nxConfiguration: this.readNxConfiguration(workspaceRoot),
        }),
      ),
      outputPath: DEFAULT_OUTPUT_PATH,
      packageName: DEFAULT_PACKAGE_NAME,
      projects: this.projectsService.listWorkspaceProjects(workspaceRoot),
    });
  }

  /**
   * Whether a path resolves to the emitted plugin, and so is ours to replace.
   *
   * A dangling link left by this bootstrap counts too.
   */
  private leadsTo(args: { linkPath: string; outputPath: string }): boolean {
    try {
      return realpathSync(args.linkPath) === realpathSync(args.outputPath);
    } catch {
      return !existsSync(args.linkPath);
    }
  }

  /**
   * Links the emitted plugin into the root `node_modules`.
   *
   * pnpm will not create it; a `workspace:*` dependency fails a fresh install.
   */
  private linkPlugin(workspaceRoot: string): void {
    const linkPath = path.resolve(
      workspaceRoot,
      "node_modules",
      DEFAULT_PACKAGE_NAME,
    );
    const outputPath = path.resolve(workspaceRoot, DEFAULT_OUTPUT_PATH);

    mkdirSync(path.dirname(linkPath), { recursive: true });

    // The plugin's name is unscoped, so an installed dependency could occupy this path.
    // Refuse rather than delete it. Checks where the path leads, since pnpm symlinks its store.
    if (
      lstatSync(linkPath, { throwIfNoEntry: false }) !== undefined &&
      !this.leadsTo({ linkPath, outputPath })
    ) {
      throw new Error(
        `node_modules/${DEFAULT_PACKAGE_NAME} is an installed package, not a link to ${DEFAULT_OUTPUT_PATH}. Rename the emitted plugin via the sync generator's packageName option.`,
      );
    }

    // `rmSync` on a symlink removes the link, never what it points at, so a
    // re-run replaces the link rather than writing through into the emitted
    // directory.
    rmSync(linkPath, { force: true, recursive: true });
    symlinkSync(
      path.relative(path.dirname(linkPath), outputPath),
      linkPath,
      "dir",
    );
  }

  /**
   * Reads `nx.json`, or nothing when there is none.
   *
   * `resolveConfigurationPath` then refuses for want of a registered path.
   */
  private readNxConfiguration(workspaceRoot: string): unknown {
    const nxConfigurationPath = path.resolve(
      workspaceRoot,
      NX_CONFIGURATION_FILENAME,
    );

    if (!existsSync(nxConfigurationPath)) {
      return undefined;
    }

    const parsed: unknown = JSON.parse(
      readFileSync(nxConfigurationPath, "utf8"),
    );

    return parsed;
  }

  /**
   * Writes the emitted files, replacing whatever the last emit left behind.
   *
   * Clears `src` first, so dropped generators lose their schemas.
   */
  private writePlugin(args: {
    files: EmittedFile[];
    workspaceRoot: string;
  }): void {
    rmSync(path.resolve(args.workspaceRoot, DEFAULT_OUTPUT_PATH, "src"), {
      force: true,
      recursive: true,
    });

    for (const file of args.files) {
      const absolutePath = path.resolve(args.workspaceRoot, file.filePath);

      mkdirSync(path.dirname(absolutePath), { recursive: true });
      writeFileSync(absolutePath, file.content, "utf8");
    }
  }

  // 🌎 Public Methods

  /**
   * Emits the generator plugin and links it for Nx.
   *
   * Calls `emitPlugin` directly; `nx sync` would build the whole graph first.
   */
  public async bootstrap(workspaceRoot: string): Promise<EmittedFile[]> {
    const files = await this.emitPluginFiles(workspaceRoot);

    this.writePlugin({ files, workspaceRoot });
    this.linkPlugin(workspaceRoot);

    return files;
  }
}
