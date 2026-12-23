import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { SupervisorService } from "@codebase/processes";

import { LOCK_PATH } from "./local-services-lock.constants";

/**
 * Lets one process at a time run a task, taking over from a dead one.
 *
 * The lock is a folder of numbered claims; the highest holds it. Only one taker
 * can create the next number, so none deletes another's live claim.
 */
@Injectable()
export class LocalServicesLockService {
  // 🏗 Dependency Injection

  constructor(private readonly supervisor: SupervisorService) {}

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

  /** Whether a claim's process still runs. A released claim is empty. */
  private isHeld(file: string): boolean {
    let owner: string;

    try {
      owner = fs.readFileSync(file, "utf8");
    } catch {
      // A newer claim's holder deleted it, so look again.
      return true;
    }

    const [pid, startTime] = owner.split(" ");

    if (!pid) {
      return false;
    }

    try {
      process.kill(Number(pid), 0);
    } catch (error: unknown) {
      return (
        error instanceof Error && "code" in error && error.code === "EPERM"
      );
    }

    // A reused process id belongs to a process that started at another time.
    return this.startTimeOf(Number(pid)) === startTime;
  }

  /** When a process started, on Linux; empty elsewhere. */
  private startTimeOf(pid: number): string {
    try {
      const stat = fs.readFileSync(`/proc/${String(pid)}/stat`, "utf8");

      // Field 22; the name before it may hold spaces, so count from its end.
      return stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19] ?? "";
    } catch {
      return "";
    }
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

  /** Runs a task while holding the lock, waiting for whoever has it. */
  public async hold<Result>(task: () => Promise<Result>): Promise<Result> {
    const folder = path.join(os.homedir(), LOCK_PATH);
    fs.mkdirSync(folder, { recursive: true });

    let file = this.take(folder);

    if (file === undefined) {
      console.info(
        "⏳ Another run is starting local services. Waiting for it...",
      );
    }

    while (file === undefined) {
      await this.supervisor.wait(1);
      file = this.take(folder);
    }

    try {
      return await task();
    } finally {
      // Emptied, not deleted, so the numbers only ever grow.
      fs.writeFileSync(file, "");
    }
  }
}
