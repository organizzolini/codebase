import fs from "node:fs";
import path from "node:path";

import { ExecutionService } from "@codebase/processes";

/** What a fixture tarball's package declares. */
export interface FixtureTarballOptions {
  /** Name of a command the package installs, printing its name and arguments. */
  readonly bin?: string;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly name: string;
  /** Written as the manifest's `publishConfig`, as a published package's would be. */
  readonly publishConfig?: Readonly<Record<string, string>>;
  readonly version: string;
}

/** Packs a tiny package into `<directory>/<flat-name>-<version>.tgz` and returns that path. */
export async function createFixtureTarball(
  directory: string,
  options: FixtureTarballOptions,
): Promise<string> {
  const { bin, dependencies = {}, name, publishConfig, version } = options;
  const flatName = name.replace(/^@/u, "").replace("/", "-");
  const staging = fs.mkdtempSync(path.join(directory, "stage-"));
  const packageDirectory = path.join(staging, "package");
  fs.mkdirSync(packageDirectory);

  const manifest = {
    ...(bin === undefined ? {} : { bin: { [bin]: "bin.js" } }),
    dependencies,
    name,
    ...(publishConfig === undefined ? {} : { publishConfig }),
    version,
  };
  fs.writeFileSync(
    path.join(packageDirectory, "package.json"),
    JSON.stringify(manifest),
  );
  fs.writeFileSync(
    path.join(packageDirectory, "bin.js"),
    `#!/usr/bin/env node\nprocess.stdout.write(["${bin ?? name}", ...process.argv.slice(2)].join(" "));\n`,
    { mode: 0o755 },
  );

  const tarball = path.join(directory, `${flatName}-${version}.tgz`);
  const pack = ["tar", "-czf", tarball, "-C", staging, "package"] as const;
  const execution = new ExecutionService();

  execution.requireSuccess(
    await execution.executeAsync(pack),
    execution.commandLine(pack),
  );
  fs.rmSync(staging, { force: true, recursive: true });

  return tarball;
}
