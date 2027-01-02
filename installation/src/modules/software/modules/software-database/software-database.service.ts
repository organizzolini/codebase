import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService, LocatorService } from "@codebase/processes";

import { CURL_RETRY_ARGUMENTS } from "../../../release-archives/release-archives.constants";
import {
  PGDG_APT_SOURCE_FILE,
  PGDG_KEY_FILE,
  PGDG_KEY_URL,
  PGDG_REPOSITORY_URL,
  POSTGRES_APT_BIN_DIRECTORY,
  POSTGRES_APT_PACKAGE,
  POSTGRES_LINKED_TOOLS,
} from "../../software.constants";

/**
 * Installs the database tools: squawk, the PostgreSQL migration linter, and
 * the PostgreSQL 19 client tools `pg_dump` and `pg_restore`.
 *
 * The client tools come from Homebrew on a Mac and from the PostgreSQL apt
 * repository on Linux, which is the only place Ubuntu and Debian publish 19.
 */
@Injectable()
export class SoftwareDatabaseService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: LocatorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareDatabaseService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Adds the PostgreSQL apt source and its signing key.
   * Both are built in a scratch directory first, since `/etc` belongs to root.
   */
  private async addAptRepository(codename: string): Promise<void> {
    const scratch = path.join(os.tmpdir(), "postgresql-apt");
    const key = `${scratch}.asc`;
    const keyring = `${scratch}.gpg`;
    const source = `${scratch}.list`;

    fs.writeFileSync(
      source,
      `deb ${PGDG_REPOSITORY_URL} ${codename}-pgdg main\n`,
    );
    // postgresql.org drops the odd connection, so let curl try again.
    await this.execution.executeAsyncOrThrow([
      "curl",
      "-fsSL",
      ...CURL_RETRY_ARGUMENTS,
      "-o",
      key,
      PGDG_KEY_URL,
    ]);
    await this.execution.executeAsyncOrThrow([
      "gpg",
      "--batch",
      "--yes",
      "--dearmor",
      "-o",
      keyring,
      key,
    ]);
    await this.asRoot("install", ["-m", "644", source, PGDG_APT_SOURCE_FILE]);
    await this.asRoot("install", ["-m", "644", keyring, PGDG_KEY_FILE]);
  }

  /** Runs a command as root: directly when this process is root, else through `sudo`. */
  private async asRoot(command: string, args: string[]): Promise<void> {
    await this.execution.executeAsyncOrThrow(
      this.isRoot() ? [command, ...args] : ["sudo", command, ...args],
    );
  }

  /** Whether `pg_dump` exists and is PostgreSQL 19. */
  private hasCurrentPostgres(): boolean {
    return (
      this.locator.locate("pg_dump") !== undefined &&
      this.execution.execute(["pg_dump", "--version"]).stdout.includes("19.")
    );
  }

  /** Installs PostgreSQL 19 on this machine, however its package manager does. */
  private async installPostgresClient(): Promise<void> {
    if (this.locator.platform() === "darwin") {
      this.execution.executeOrThrow(["brew", "install", "postgresql@19"], {
        output: "inherit",
      });
      this.execution.executeOrThrow(
        ["brew", "link", "--force", "--overwrite", "postgresql@19"],
        { output: "inherit" },
      );

      return;
    }

    if (
      this.locator.locate("apt-get") === undefined ||
      (!this.isRoot() && this.locator.locate("sudo") === undefined)
    ) {
      throw new Error(
        "apt-get is not usable here; install postgresql-client-19 by hand",
      );
    }

    await this.installPostgresWithApt();
  }

  /** Installs PostgreSQL 19 from the PostgreSQL apt repository, as root or through `sudo`. */
  private async installPostgresWithApt(): Promise<void> {
    const codename = /^VERSION_CODENAME=(\S+)$/mu.exec(
      fs.readFileSync("/etc/os-release", "utf8"),
    )?.[1];

    if (codename === undefined) {
      throw new Error("/etc/os-release does not name a VERSION_CODENAME");
    }

    await this.addAptRepository(codename);
    await this.asRoot("apt-get", ["update", "-qq"]);
    await this.asRoot("apt-get", [
      "install",
      "-y",
      "-qq",
      POSTGRES_APT_PACKAGE,
    ]);
    await this.linkPostgresTools();
  }

  /** Whether this process is root, which needs no `sudo`. */
  private isRoot(): boolean {
    return process.getuid?.() === 0;
  }

  /**
   * Links PostgreSQL 19's tools into `~/.local/bin`, ahead of any other server's.
   * Another version's `pg_dump` wrapper in /usr/bin would otherwise win.
   */
  private async linkPostgresTools(): Promise<void> {
    const binaryDirectory = path.join(os.homedir(), ".local", "bin");

    await this.execution.executeAsyncOrThrow(["mkdir", "-p", binaryDirectory]);

    for (const tool of POSTGRES_LINKED_TOOLS) {
      await this.execution.executeAsyncOrThrow([
        "ln",
        "-sf",
        path.join(POSTGRES_APT_BIN_DIRECTORY, tool),
        path.join(binaryDirectory, tool),
      ]);
    }
  }

  /** Reads a tool's version for the summary, or says it is not installed. */
  private readVersion(command: string): string {
    const result = this.execution.execute([command, "--version"]);

    return result.status === 0
      ? `${result.stdout}${result.stderr}`.trim()
      : "not installed";
  }

  // 🌎 Public Methods

  /** Installs squawk and the PostgreSQL 19 tools. */
  public async installDatabaseTools(): Promise<void> {
    await this.installSquawk();
    await this.installPostgres();
  }

  /** Installs PostgreSQL 19 unless its tools are already present. */
  public async installPostgres(): Promise<void> {
    console.info(
      "🔍 Checking for PostgreSQL 19 tools (pg_dump, pg_restore)...",
    );

    if (this.hasCurrentPostgres()) {
      console.info("👍 PostgreSQL 19 tools are already installed.");
    } else {
      console.info(
        "📦 PostgreSQL 19 tools not found or incorrect version. Installing...",
      );
      await this.installPostgresClient();
      console.info("✅ PostgreSQL 19 tools installed.");
    }

    console.info(`   PostgreSQL:  ${this.readVersion("pg_dump")}`);
  }

  /**
   * Installs squawk globally through pnpm, which Node's own packages use, so
   * lint-staged finds a native binary on `PATH`.
   */
  public async installSquawk(): Promise<void> {
    console.info("🔍 Checking for squawk installation...");

    if (this.locator.locate("squawk") === undefined) {
      console.info("📦 squawk not found. Installing via pnpm...");
      await this.execution.executeAsyncOrThrow([
        "pnpm",
        "add",
        "-g",
        "squawk-cli",
      ]);
      console.info("✅ squawk installed via pnpm.");
    } else {
      console.info("👍 squawk is already installed.");
    }

    console.info(`   Squawk:      ${this.readVersion("squawk")}`);
  }
}
