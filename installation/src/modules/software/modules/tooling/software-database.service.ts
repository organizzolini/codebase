import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { CommandLocatorService, ExecutionService } from "@codebase/processes";

import { ReporterService } from "../../../reporter/reporter.service";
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
 * the PostgreSQL 18 client tools `pg_dump` and `pg_restore`.
 *
 * The client tools come from Homebrew on a Mac and from the PostgreSQL apt
 * repository on Linux, which is the only place Ubuntu and Debian publish 18.
 */
@Injectable()
export class SoftwareDatabaseService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: CommandLocatorService,
    private readonly reporter: ReporterService,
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
  private addAptRepository(codename: string): void {
    const scratch = path.join(os.tmpdir(), "postgresql-apt");
    const key = `${scratch}.asc`;
    const keyring = `${scratch}.gpg`;
    const source = `${scratch}.list`;

    fs.writeFileSync(
      source,
      `deb ${PGDG_REPOSITORY_URL} ${codename}-pgdg main\n`,
    );
    // postgresql.org drops the odd connection, so let curl try again.
    this.execution.executeOrThrow(
      [
        "curl",
        "-fsSL",
        "--retry",
        "5",
        "--retry-all-errors",
        "--retry-delay",
        "2",
        "-o",
        key,
        PGDG_KEY_URL,
      ],
      { output: "inherit" },
    );
    this.execution.executeOrThrow(
      ["gpg", "--batch", "--yes", "--dearmor", "-o", keyring, key],
      { output: "inherit" },
    );
    this.asRoot("install", ["-m", "644", source, PGDG_APT_SOURCE_FILE]);
    this.asRoot("install", ["-m", "644", keyring, PGDG_KEY_FILE]);
  }

  /** Runs a command as root: directly when this process is root, else through `sudo`. */
  private asRoot(command: string, args: string[]): void {
    this.execution.executeOrThrow(
      this.isRoot() ? [command, ...args] : ["sudo", command, ...args],
      { output: "inherit" },
    );
  }

  /** Whether `pg_dump` exists and is PostgreSQL 18. */
  private hasPostgres18(): boolean {
    return (
      this.locator.locate("pg_dump") !== undefined &&
      this.execution.execute(["pg_dump", "--version"]).stdout.includes("18.")
    );
  }

  /** Installs PostgreSQL 18 on this machine, however its package manager does. */
  private installPostgresClient(): void {
    if (this.locator.platform() === "darwin") {
      this.execution.executeOrThrow(["brew", "install", "postgresql@18"], {
        output: "inherit",
      });
      this.execution.executeOrThrow(
        ["brew", "link", "--force", "--overwrite", "postgresql@18"],
        { output: "inherit" },
      );

      return;
    }

    if (
      this.locator.locate("apt-get") === undefined ||
      (!this.isRoot() && this.locator.locate("sudo") === undefined)
    ) {
      throw new Error(
        "apt-get is not usable here; install postgresql-client-18 by hand",
      );
    }

    this.installPostgresWithApt();
  }

  /** Installs PostgreSQL 18 from the PostgreSQL apt repository, as root or through `sudo`. */
  private installPostgresWithApt(): void {
    const codename = /^VERSION_CODENAME=(\S+)$/mu.exec(
      fs.readFileSync("/etc/os-release", "utf8"),
    )?.[1];

    if (codename === undefined) {
      throw new Error("/etc/os-release does not name a VERSION_CODENAME");
    }

    this.addAptRepository(codename);
    this.asRoot("apt-get", ["update", "-qq"]);
    this.asRoot("apt-get", ["install", "-y", "-qq", POSTGRES_APT_PACKAGE]);
    this.linkPostgresTools();
  }

  /** Whether this process is root, which needs no `sudo`. */
  private isRoot(): boolean {
    return process.getuid?.() === 0;
  }

  /**
   * Links PostgreSQL 18's tools into `~/.local/bin`, ahead of any other server's.
   * Another version's `pg_dump` wrapper in /usr/bin would otherwise win.
   */
  private linkPostgresTools(): void {
    const binaryDirectory = path.join(os.homedir(), ".local", "bin");

    this.execution.executeOrThrow(["mkdir", "-p", binaryDirectory], {
      output: "inherit",
    });

    for (const tool of POSTGRES_LINKED_TOOLS) {
      this.execution.executeOrThrow(
        [
          "ln",
          "-sf",
          path.join(POSTGRES_APT_BIN_DIRECTORY, tool),
          path.join(binaryDirectory, tool),
        ],
        { output: "inherit" },
      );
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

  /** Installs squawk and the PostgreSQL 18 tools. */
  public installDatabaseTools(): void {
    this.installSquawk();
    this.installPostgres();
  }

  /** Installs PostgreSQL 18 unless its tools are already present. */
  public installPostgres(): void {
    this.reporter.print(
      "🔍 Checking for PostgreSQL 18 tools (pg_dump, pg_restore)...",
    );

    if (this.hasPostgres18()) {
      this.reporter.print("👍 PostgreSQL 18 tools are already installed.");
    } else {
      this.reporter.print(
        "📦 PostgreSQL 18 tools not found or incorrect version. Installing...",
      );
      this.installPostgresClient();
      this.reporter.print("✅ PostgreSQL 18 tools installed.");
    }

    this.reporter.print(`   PostgreSQL:  ${this.readVersion("pg_dump")}`);
  }

  /**
   * Installs squawk globally through pnpm, which Node's own packages use, so
   * lint-staged finds a native binary on `PATH`.
   */
  public installSquawk(): void {
    this.reporter.print("🔍 Checking for squawk installation...");

    if (this.locator.locate("squawk") === undefined) {
      this.reporter.print("📦 squawk not found. Installing via pnpm...");
      this.execution.executeOrThrow(["pnpm", "add", "-g", "squawk-cli"], {
        output: "inherit",
      });
      this.reporter.print("✅ squawk installed via pnpm.");
    } else {
      this.reporter.print("👍 squawk is already installed.");
    }

    this.reporter.print(`   Squawk:      ${this.readVersion("squawk")}`);
  }
}
