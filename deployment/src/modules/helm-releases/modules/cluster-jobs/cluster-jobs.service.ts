import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { WORKSPACE_ROOT } from "../../helm-releases.constants";
import { HelmReleasesService } from "../../helm-releases.service";

import {
  ENTRY_FILE,
  JOB_CHART,
  jobListSchema,
  jobSchema,
  runningJobMessage,
  startedJobMessage,
  unknownProjectMessage,
} from "./cluster-jobs.constants";

import type { HelmRelease } from "../../helm-releases.types";
import type { ClusterJob } from "./cluster-jobs.types";
import type { Command } from "@codebase/processes";

/**
 * Starts a project's command line as a Job, with `kubectl` alone. Every Job of
 * a project has one name, so the cluster itself refuses a second while one runs.
 */
@Injectable()
export class ClusterJobsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly helmReleases: HelmReleasesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Removes the finished Job, freeing its name, by uid, so never a Job started
   * meanwhile.
   * @throws When the Job is still running.
   */
  private clearFinished(job: string, namespace: string): void {
    const found = this.execution.executeOrThrow([
      "kubectl",
      "get",
      "job",
      job,
      "--namespace",
      namespace,
      "--ignore-not-found",
      "--output",
      "json",
    ]).stdout;
    if (found.trim() === "") return;

    const { finished, uid } = jobSchema.parse(JSON.parse(found));
    if (!finished) throw new Error(runningJobMessage(job, namespace));

    this.execution.executeOrThrow(
      [
        "kubectl",
        "delete",
        "--raw",
        `/apis/batch/v1/namespaces/${namespace}/jobs/${job}`,
        "--filename",
        "-",
      ],
      {
        input: JSON.stringify({
          apiVersion: "v1",
          kind: "DeleteOptions",
          preconditions: { uid },
          propagationPolicy: "Background",
        }),
      },
    );
  }

  /**
   * Creates the Job. A finished one goes only when its name is taken, so a
   * refused Job costs no logs.
   */
  private create(job: string, namespace: string, manifest: string): void {
    const command: Command = [
      "kubectl",
      "create",
      "--namespace",
      namespace,
      "--filename",
      "-",
    ];
    const first = this.execution.execute(command, { input: manifest });
    if (first.status === 0) return;
    if (!first.stderr.includes("(AlreadyExists)")) {
      this.execution.requireSuccess(first, this.execution.commandLine(command));
    }

    this.clearFinished(job, namespace);
    this.execution.executeOrThrow(command, { input: manifest });
  }

  /** Renders the Job's manifest from the shared chart and the project's values. */
  private render(
    { arguments: given, project, settings = {} }: ClusterJob,
    database: string,
    chart: readonly string[],
  ): string {
    // Values arrive on standard input as JSON, so helm parses none of them, and
    // a doubled `$` stops Kubernetes expanding an argument.
    const input = JSON.stringify({
      args: [
        ENTRY_FILE,
        ...given.map((argument) => argument.replaceAll("$", "$$$$")),
      ],
      database,
      settings,
    });

    return this.execution.executeOrThrow(
      ["helm", "template", `${project}-cli`, ...chart, "--values", "-"],
      { input },
    ).stdout;
  }

  /**
   * The release of the project's command line, in the project's namespace.
   * @throws When it has none, naming the projects that do.
   */
  private selectRelease(
    releases: readonly HelmRelease[],
    project: string,
  ): HelmRelease {
    const commandLines = new Map(
      releases
        .filter(
          ({ chart, release }) => chart === JOB_CHART && release !== chart,
        )
        .map((release) => [
          release.release.slice(JOB_CHART.length + 1).replace(/-cli$/u, ""),
          release,
        ]),
    );
    const release = commandLines.get(project);
    if (release === undefined) {
      throw new Error(unknownProjectMessage(project, [...commandLines.keys()]));
    }

    // Without the placeholder tag of a project not yet released, helm refuses it.
    return { ...release, namespace: project, strings: {} };
  }

  // 🌎 Public Methods

  /**
   * Finds every Job of the cluster that has not ended, whoever started it.
   * @returns Each as `<namespace>/<name>`.
   */
  public listRunning(): string[] {
    const { stdout } = this.execution.executeOrThrow([
      "kubectl",
      "get",
      "jobs",
      "--all-namespaces",
      "--output",
      "json",
    ]);

    return jobListSchema
      .parse(JSON.parse(stdout))
      .items.filter(({ finished }) => !finished)
      .map(({ name, namespace }) => `${namespace}/${name}`);
  }

  /**
   * Starts the Job, without waiting.
   * @returns How to follow it, as Markdown.
   * @throws When the last Job still runs, or a tool fails.
   */
  public start(job: ClusterJob, root = WORKSPACE_ROOT): string {
    const { project, target } = job;
    const name = `${project}-cli-${JOB_CHART}`;
    const database = `${project}_${target}`;
    const release = this.selectRelease(
      this.helmReleases.discover(root),
      project,
    );
    const manifest = this.render(
      job,
      database,
      this.helmReleases.chartArguments(root, release),
    );

    this.create(name, project, manifest);

    return startedJobMessage(name, project, database);
  }
}
