import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService, SupervisorService } from "@codebase/processes";

import { IMAGE_BUILD_LOG_PATH } from "../postgres-image/postgres-image.constants";

import {
  LOCAL_SERVICES_LOG_PATH,
  LOCK_PATH,
  LOCK_WAIT_ATTEMPTS,
  PROCESS_QUERY_TIMEOUT,
} from "./local-services-lock.constants";

/**
 * Lets one process at a time run a task, taking over from a dead one.
 *
 * The lock is a folder of numbered claims; the highest holds it. Only one taker
 * can create the next number, so none deletes another's live claim.
 */
@Injectable()
export class LocalServicesLockService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly supervisor: SupervisorService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Creates a claim holding this process, unless that number is taken. */
  private claim(folder: string, file: string): boolean {
    const draft = path.join(folder, `draft-${randomUUID()}`);
    fs.writeFileSync(
      draft,
      `${String(process.pid)} ${this.startTimeOf(process.pid)}`,
    );

    try {
      // A link appears whole, or fails when the number is taken.
      fs.linkSync(draft, file);

      return true;
    } catch {
      return false;
    } finally {
      fs.rmSync(draft);
    }
  }

  /** The numbers of the claims in the folder. */
  private claimsIn(folder: string): number[] {
    return fs
      .readdirSync(folder)
      .map(Number)
      .filter((number) => Number.isInteger(number));
  }

  /** Whether a process of this id runs, whoever owns it. */
  private isAlive(pid: number): boolean {
    // Zero and below would signal a whole process group.
    if (!(pid > 0)) {
      return false;
    }

    try {
      process.kill(pid, 0);

      return true;
    } catch (error: unknown) {
      return (
        error instanceof Error && "code" in error && error.code === "EPERM"
      );
    }
  }

  /** Whether a claim's process still runs. A released claim is empty. */
  private isHeld(file: string): boolean {
    let owner: string;

    try {
      owner = fs.readFileSync(file, "utf8");
    } catch {
      // A newer claim's holder deleted it, so look again.
      return true;
    }

    const separator = owner.indexOf(" ");
    const pid = Number(owner.slice(0, separator));
    const claimed = owner.slice(separator + 1);

    if (!this.isAlive(pid)) {
      return false;
    }

    const current = this.startTimeOf(pid);

    // Another start time means a reused id. Unable to tell means still held.
    return claimed === "" || current === "" || current === claimed;
  }

  /** Says which process and claim kept this run waiting. */
  private reportHolder(folder: string): void {
    const file = path.join(folder, String(Math.max(...this.claimsIn(folder))));
    const [pid] = fs.readFileSync(file, "utf8").split(" ");

    console.info(
      `⚠️  Process ${String(pid)} still holds ${file}, so local services were not started.`,
    );
  }

  /** When a process started, on Linux and macOS; empty when `ps` cannot say. */
  private startTimeOf(pid: number): string {
    const result = this.execution.execute(
      ["ps", "-o", "lstart=", "-p", String(pid)],
      {
        // Two runs must write the same moment the same way.
        env: { LC_ALL: "C", TZ: "UTC" },
        timeout: PROCESS_QUERY_TIMEOUT,
      },
    );

    return result.status === 0 ? result.stdout.trim() : "";
  }

  /** Claims the lock, returning the claim's file, unless another holds it. */
  private take(folder: string): string | undefined {
    const latest = Math.max(0, ...this.claimsIn(folder));

    if (latest > 0 && this.isHeld(path.join(folder, String(latest)))) {
      return undefined;
    }

    const next = latest + 1;
    const file = path.join(folder, String(next));

    if (!this.claim(folder, file)) {
      return undefined;
    }

    const claims = this.claimsIn(folder);

    // A slow taker can claim a number that was already passed and deleted.
    if (claims.some((number) => number > next)) {
      fs.rmSync(file);

      return undefined;
    }

    for (const number of claims.filter((other) => other < next)) {
      fs.rmSync(path.join(folder, String(number)), { force: true });
    }

    return file;
  }

  // 🌎 Public Methods

  /** Runs a task while holding the lock, waiting a bounded time for its holder. */
  public async hold(task: () => Promise<void>): Promise<void> {
    const folder = path.join(os.homedir(), LOCK_PATH);
    fs.mkdirSync(folder, { recursive: true });

    let file = this.take(folder);

    if (file === undefined) {
      const hookLog = path.join(os.homedir(), LOCAL_SERVICES_LOG_PATH);
      const buildLog = path.join(os.homedir(), IMAGE_BUILD_LOG_PATH);

      console.info(
        `⏳ Another run is starting local services. Waiting for it... Its logs are ${hookLog} (a session hook's run) and ${buildLog} (an image build).`,
      );
    }

    for (
      let attempt = 0;
      file === undefined && attempt < LOCK_WAIT_ATTEMPTS;
      attempt += 1
    ) {
      await this.supervisor.wait(1);
      file = this.take(folder);
    }

    if (file === undefined) {
      this.reportHolder(folder);

      return;
    }

    try {
      await task();
    } finally {
      // Emptied, not deleted, so the numbers only ever grow.
      fs.writeFileSync(file, "");
    }
  }
}
