import {
  existsSync,
  mkdirSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { lstat, readlink } from "node:fs/promises";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "../../../options/options.service";
import { ProjectsService } from "../../../plugin/modules/projects/projects.service";
import { DEFAULT_OUTPUT_PATH } from "../../generator.constants";
import { GeneratorService } from "../../generator.service";

import { BootstrapService } from "./bootstrap.service";

// What the emitted files contain is the generator service's business and is
// tested there; what this service owns is putting them where Nx looks.

const emitPlugin = vi.fn<GeneratorService["emitPlugin"]>();
const readNxConfiguration = vi.fn<ProjectsService["readNxConfiguration"]>();
const resolveConfigurationPath =
  vi.fn<OptionsService["resolveConfigurationPath"]>();

describe(BootstrapService, () => {
  let service: BootstrapService;
  let workspaceRoot: string;

  beforeEach(async () => {
    workspaceRoot = createTemporaryDirectory("bootstrap");
    emitPlugin.mockResolvedValue([
      {
        content: '{ "generators": {} }\n',
        filePath: path.join(DEFAULT_OUTPUT_PATH, "generators.json"),
      },
      {
        content: "{}\n",
        filePath: path.join(DEFAULT_OUTPUT_PATH, "src/schemas/kept.json"),
      },
    ]);
    resolveConfigurationPath.mockReturnValue("conformetry.config.ts");
    ({ instance: service } = await buildTestingModule(BootstrapService, {
      providers: [
        {
          provide: GeneratorService,
          useValue: createMock<GeneratorService>({ emitPlugin }),
        },
        {
          provide: OptionsService,
          useValue: createMock<OptionsService>({ resolveConfigurationPath }),
        },
        {
          provide: ProjectsService,
          useValue: createMock<ProjectsService>({
            listWorkspaceProjects: () => [],
            readNxConfiguration,
          }),
        },
      ],
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BootstrapService, {
      mocks: [GeneratorService, OptionsService, ProjectsService],
    });

    expect(instance).toBeInstanceOf(BootstrapService);
  });

  describe("bootstrap", () => {
    it("writes every emitted file to disk", async () => {
      await service.bootstrap(workspaceRoot);

      expect(
        readFileSync(
          path.join(workspaceRoot, DEFAULT_OUTPUT_PATH, "generators.json"),
          "utf8",
        ),
      ).toBe('{ "generators": {} }\n');
    });

    it("drops a schema the configuration no longer declares", async () => {
      const schemasPath = path.join(
        workspaceRoot,
        DEFAULT_OUTPUT_PATH,
        "src/schemas",
      );

      mkdirSync(schemasPath, { recursive: true });
      writeFileSync(path.join(schemasPath, "removed.json"), "{}\n", "utf8");

      await service.bootstrap(workspaceRoot);

      expect(existsSync(path.join(schemasPath, "removed.json"))).toBe(false);
      expect(existsSync(path.join(schemasPath, "kept.json"))).toBe(true);
    });

    it("links the emitted plugin into the root node_modules", async () => {
      await service.bootstrap(workspaceRoot);

      const linkPath = path.join(workspaceRoot, "node_modules/conformetry");
      const linkStatistics = await lstat(linkPath);

      expect(linkStatistics.isSymbolicLink()).toBe(true);
      // Relative, so the link keeps working if the workspace is moved.
      expect(path.isAbsolute(await readlink(linkPath))).toBe(false);
      expect(readFileSync(path.join(linkPath, "generators.json"), "utf8")).toBe(
        '{ "generators": {} }\n',
      );
    });

    it("replaces the link rather than failing when bootstrapped twice", async () => {
      await service.bootstrap(workspaceRoot);

      await expect(service.bootstrap(workspaceRoot)).resolves.toHaveLength(2);
    });

    it("refuses to overwrite an installed package of the same name", async () => {
      // The plugin's name is unscoped, so an unrelated dependency could hold
      // this path; deleting it would be worse than failing to link.
      mkdirSync(path.join(workspaceRoot, "node_modules/conformetry"), {
        recursive: true,
      });

      await expect(service.bootstrap(workspaceRoot)).rejects.toThrow(
        "is an installed package",
      );
    });

    it("replaces a dangling link left behind by a deleted emit", async () => {
      // A link this bootstrap made previously, whose target has since been
      // removed, still counts as ours — `realpathSync` throws on it, and the
      // fallback treats a link with nothing on disk as leading nowhere else.
      mkdirSync(path.join(workspaceRoot, "node_modules"), { recursive: true });
      symlinkSync(
        path.join(workspaceRoot, "no-longer-there"),
        path.join(workspaceRoot, "node_modules/conformetry"),
        "dir",
      );

      await expect(service.bootstrap(workspaceRoot)).resolves.toHaveLength(2);

      const linkPath = path.join(workspaceRoot, "node_modules/conformetry");

      expect(readFileSync(path.join(linkPath, "generators.json"), "utf8")).toBe(
        '{ "generators": {} }\n',
      );
    });

    it("refuses a link to somewhere other than the emitted plugin", async () => {
      // pnpm installs packages as symlinks into its store, so being a link is
      // no evidence the link is this bootstrap's.
      const installedPath = path.join(workspaceRoot, "store/conformetry");

      mkdirSync(installedPath, { recursive: true });
      mkdirSync(path.join(workspaceRoot, "node_modules"), { recursive: true });
      symlinkSync(
        installedPath,
        path.join(workspaceRoot, "node_modules/conformetry"),
        "dir",
      );

      await expect(service.bootstrap(workspaceRoot)).rejects.toThrow(
        "is an installed package",
      );
    });

    it("returns the files it emitted", async () => {
      await expect(service.bootstrap(workspaceRoot)).resolves.toHaveLength(2);
    });

    it("emits from the path the workspace registered the plugin with", async () => {
      const nxConfiguration = {
        plugins: [
          {
            options: { configurationPath: "elsewhere/conformetry.config.ts" },
            plugin: "@conformetry/nx",
          },
        ],
      };

      readNxConfiguration.mockReturnValue(nxConfiguration);
      resolveConfigurationPath.mockReturnValue(
        "elsewhere/conformetry.config.ts",
      );

      await service.bootstrap(workspaceRoot);

      // A postinstall gets no options from Nx, so the registration is read.
      expect(readNxConfiguration).toHaveBeenCalledWith(workspaceRoot);
      expect(resolveConfigurationPath).toHaveBeenCalledWith(
        expect.objectContaining({ nxConfiguration }),
      );
      expect(emitPlugin).toHaveBeenCalledWith({
        configurationPath: path.join(
          workspaceRoot,
          "elsewhere/conformetry.config.ts",
        ),
        outputPath: DEFAULT_OUTPUT_PATH,
        packageName: "conformetry",
        projects: [],
      });
    });

    it("refuses to emit when the workspace has no nx.json to read a path from", async () => {
      readNxConfiguration.mockReturnValue(undefined);
      resolveConfigurationPath.mockImplementation(() => {
        throw new Error('The "configurationPath" option is required');
      });

      await expect(service.bootstrap(workspaceRoot)).rejects.toThrow(
        "configurationPath",
      );
      expect(resolveConfigurationPath).toHaveBeenCalledWith({
        nxConfiguration: undefined,
      });
      expect(emitPlugin).not.toHaveBeenCalled();
    });
  });
});
