import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { ClusterJobsService } from "../../cluster-jobs.service";

import {
  attachmentsSchema,
  busyMessage,
  CLAIM_SELECTOR,
  claimSchema,
  CLUSTER,
  clusterSchema,
  failedMessage,
  FILESYSTEM_COMMAND,
  grewMessage,
  grownMessage,
  isGrown,
  NAMESPACE,
  notGrownMessage,
  readyMessage,
  runningBackupsSchema,
  stoppedMessage,
  TIMEOUTS,
  TRANSACTIONS_QUERY,
} from "./grow-volume.constants";

import type { PostgresVolume } from "./grow-volume.types";

/**
 * Grows the volume of the shared Postgres cluster to the size its claim asks
 * for. Linode expands only a detached volume, so Postgres stops meanwhile.
 */
@Injectable()
export class GrowVolumeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly clusterJobs: ClusterJobsService,
    private readonly execution: ExecutionService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(GrowVolumeService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Stops Postgres until the volume has its new size. The volume must leave its
   * node too: attached, it keeps showing the node its old size.
   */
  private expand({ name, persistentVolume, requested }: PostgresVolume): void {
    const attachments = attachmentsSchema
      .parse(this.read("volumeattachments"))
      .items.filter(
        ({ spec }) => spec.source.persistentVolumeName === persistentVolume,
      )
      .map(({ metadata }) => `volumeattachment/${metadata.name}`);

    this.logger.log("🛑 Stopping Postgres");
    this.hibernate("on");
    this.waitFor([`pod/${name}`], "delete", TIMEOUTS.stop);

    this.logger.log("🔌 Detaching the volume");
    if (attachments.length > 0) {
      this.waitFor(attachments, "delete", TIMEOUTS.detach);
    }

    this.logger.log("📈 Expanding the volume");
    this.waitFor(
      [`pv/${persistentVolume}`],
      `jsonpath={.spec.capacity.storage}=${String(requested)}Gi`,
      TIMEOUTS.expand,
    );
  }

  /** Asks CloudNativePG to stop Postgres and keep its volume, or to start it. */
  private hibernate(state: "off" | "on"): void {
    this.kubectl(
      "annotate",
      CLUSTER,
      "--overwrite",
      `cnpg.io/hibernation=${state}`,
    );
  }

  /** Runs `kubectl` in the cluster's namespace, and throws when it fails. */
  private kubectl(...given: string[]): string {
    return this.execution.executeOrThrow([
      "kubectl",
      "--namespace",
      NAMESPACE,
      ...given,
    ]).stdout;
  }

  /** What runs now that a restart would break. */
  private listWork({ name }: PostgresVolume): string[] {
    const backups = runningBackupsSchema.parse(
      this.read("backups.postgresql.cnpg.io"),
    );
    const transactions = this.runInPostgres(name, [
      "psql",
      "--no-align",
      "--tuples-only",
      "--command",
      TRANSACTIONS_QUERY,
    ]).trim();

    return [
      ...this.clusterJobs.listRunning().map((job) => `the Job ${job}`),
      ...backups.map((backup) => `the backup ${backup}`),
      ...(transactions === "" ? [] : [`the transactions of ${transactions}`]),
    ];
  }

  /** Reads resources as JSON. */
  private read(...resources: string[]): unknown {
    return JSON.parse(this.kubectl("get", ...resources, "--output", "json"));
  }

  /** Measures the volume, in the claim's words and in the filesystem's. */
  private readVolume(): PostgresVolume {
    const claim = claimSchema.parse(
      this.read("pvc", "--selector", CLAIM_SELECTOR),
    );
    const bytes = this.runInPostgres(claim.name, FILESYSTEM_COMMAND)
      .trim()
      .split("\n")
      .at(-1);

    return { ...claim, filesystem: Number(bytes) / 1024 ** 3 };
  }

  /**
   * Expands the volume, then starts Postgres whether or not that worked. Nothing
   * between the two may throw, or Postgres stays stopped.
   * @throws When either did not work, saying whether Postgres runs.
   */
  private restart(volume: PostgresVolume): void {
    const failures: string[] = [];
    try {
      this.expand(volume);
    } catch (error: unknown) {
      failures.push(this.execution.describeError(error));
    }
    try {
      this.start(volume);
    } catch (error: unknown) {
      failures.push(this.execution.describeError(error));
      throw new Error(stoppedMessage(failures), { cause: error });
    }
    if (failures.length > 0) throw new Error(failedMessage(failures));
  }

  /** Runs a command beside Postgres, in its container. */
  private runInPostgres(pod: string, command: readonly string[]): string {
    return this.kubectl(
      "exec",
      pod,
      "--container",
      "postgres",
      "--",
      ...command,
    );
  }

  /** Starts Postgres, and waits until it answers. */
  private start({ name }: PostgresVolume): void {
    this.hibernate("off");
    this.logger.log("🚀 Starting Postgres");
    this.waitFor([`pod/${name}`], "create", TIMEOUTS.start);
    this.waitFor([`pod/${name}`], "condition=Ready", TIMEOUTS.start);
  }

  /** Waits until every resource meets a condition, and throws after the timeout. */
  private waitFor(
    resources: readonly string[],
    condition: string,
    timeout: string,
  ): void {
    this.kubectl(
      "wait",
      ...resources,
      `--for=${condition}`,
      `--timeout=${timeout}`,
    );
  }

  // 🌎 Public Methods

  /**
   * Grows the volume, or only says whether it could. Postgres starts again
   * whether or not the volume grew.
   * @returns What happened, with the size `df` shows.
   * @throws When something is running, or a step fails.
   */
  public grow(isDryRun: boolean): string {
    clusterSchema.parse(this.read(CLUSTER));
    const volume = this.readVolume();
    if (isGrown(volume)) return grownMessage(volume);

    const work = this.listWork(volume);
    if (work.length > 0) throw new Error(busyMessage(work));
    if (isDryRun) return readyMessage(volume);

    this.restart(volume);
    const after = this.readVolume();
    if (!isGrown({ ...after, capacity: after.requested })) {
      throw new Error(notGrownMessage(after));
    }

    return grewMessage(volume.filesystem, after.filesystem);
  }
}
