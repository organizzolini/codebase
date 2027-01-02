import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { z } from "zod";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "../../../..");

const DOCKER_DIRECTORY = "infrastructure/docker";

/** Reads a file of the project. */
const read = (file: string): string =>
  fs.readFileSync(path.join(PROJECT_ROOT, file), "utf8");

// The release pushes both images only when one of these inputs changed.
describe("image inputs", () => {
  const { targets } = z
    .object({
      targets: z.looseObject({
        docker: z.object({ inputs: z.array(z.string()) }),
      }),
    })
    .parse(JSON.parse(read("project.json")));

  const inputs = targets.docker.inputs.map((input) =>
    input.replace("{projectRoot}/", ""),
  );

  /** The files the Dockerfile copies or mounts from its build context. */
  const copied = [
    ...read(`${DOCKER_DIRECTORY}/Dockerfile`).matchAll(
      /(?:^(?:COPY|ADD) (?!--from=)|--mount=type=bind,source=)([^\s,]+)/gm,
    ),
  ].flatMap(([, source = ""]) =>
    [
      path.join(DOCKER_DIRECTORY, source),
      ...fs.globSync(path.join(DOCKER_DIRECTORY, source, "**/*"), {
        cwd: PROJECT_ROOT,
      }),
    ].filter((file) => fs.statSync(path.join(PROJECT_ROOT, file)).isFile()),
  );

  it("name every file that goes into either image", () => {
    const missing = [
      "infrastructure/docker-compose.yml",
      `${DOCKER_DIRECTORY}/Dockerfile`,
      ...copied,
    ].filter((file) => !inputs.some((input) => path.matchesGlob(file, input)));

    expect(copied).not.toStrictEqual([]);
    expect(missing).toStrictEqual([]);
  });
});
