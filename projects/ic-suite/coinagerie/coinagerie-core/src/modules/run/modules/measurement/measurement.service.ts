import path from "node:path";

import { ConfigurationService, DEFAULT_INCLUDE } from "@coinagerie/input";
import { DeliveryService } from "@coinagerie/output";
import { Injectable } from "@nestjs/common";

import { DiscoveryService } from "../../../vocabulary/modules/discovery/discovery.service";
import { VocabularyService } from "../../../vocabulary/vocabulary.service";

import {
  nameProject,
  projectOf,
  UnmeasuredProjectError,
} from "./measurement.constants";

import type { MeasureArguments, ReadProject } from "./measurement.types";
import type { LoadConfigurationArguments } from "@coinagerie/input";
import type {
  CoinagerieMeasurement,
  MeasuredProject,
} from "@coinagerie/interface";

/**
 * Reads projects: each one's configuration and the words its code uses, which
 * checking, writing, printing and comparing all start from, and for a
 * measurement the definitions too.
 */
@Injectable()
export class MeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly deliveryService: DeliveryService,
    private readonly discoveryService: DiscoveryService,
    private readonly vocabularyService: VocabularyService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The folders under the root that hold a configuration, sorted. */
  private listProjects(args: MeasureArguments): string[] {
    const wanted = new Set(
      args.directories?.map((directory) => path.posix.join(directory, ".")),
    );
    const files = this.discoveryService.discover({
      directory: path.resolve(args.workingDirectory),
      exclude: [],
      include: [...DEFAULT_INCLUDE],
      skip: [],
    });

    return files.flatMap((file) => {
      const directory = projectOf(file, args.projectConfigurationPath);
      const kept =
        directory !== undefined && (wanted.size === 0 || wanted.has(directory));

      return kept ? [directory] : [];
    });
  }

  /** One project's words, each with the definition its glossary gives. */
  private async measureProject(
    args: MeasureArguments,
    directory: string,
  ): Promise<MeasuredProject> {
    const root = path.resolve(args.workingDirectory, directory);

    try {
      const { configuration, words } = await this.readProject({
        configurationPath: args.projectConfigurationPath,
        rootDirectory: root,
        workingDirectory: root,
      });
      const definitions = this.deliveryService.readDefinitions(
        configuration.outputs,
      );

      return {
        name: nameProject(args.workingDirectory, directory),
        root: directory,
        words: new Map(
          words.map((word) => [word, definitions.get(word) ?? ""]),
        ),
      };
    } catch (error: unknown) {
      throw new UnmeasuredProjectError(directory, error);
    }
  }

  // 🌎 Public Methods

  /** The words and definitions of every project holding a configuration. */
  async measure(args: MeasureArguments): Promise<CoinagerieMeasurement> {
    const projects: MeasuredProject[] = [];

    // One project at a time, so its files are not all open beside another's.
    for (const directory of this.listProjects(args)) {
      projects.push(await this.measureProject(args, directory));
    }

    return { projects };
  }

  /** One project's configuration, loaded, and the words collected under it. */
  async readProject(args: LoadConfigurationArguments): Promise<ReadProject> {
    const configuration =
      await this.configurationService.loadConfiguration(args);

    return {
      configuration,
      words: await this.vocabularyService.collect(configuration),
    };
  }
}
