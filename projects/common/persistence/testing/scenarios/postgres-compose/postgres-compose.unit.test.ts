import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { z } from "zod";

const INFRASTRUCTURE = path.resolve(
  import.meta.dirname,
  "../../../infrastructure",
);

/** The compose files that build this package's Dockerfile. */
const COMPOSE_FILES = ["docker-compose.yml", "docker/docker-compose.yml"];

const PROJECT_SCHEMA = z.object({
  targets: z.record(
    z.string(),
    z.looseObject({ dependsOn: z.array(z.string()).optional() }),
  ),
});

/** A file of the infrastructure folder, as text. */
const read = (file: string): string =>
  fs.readFileSync(path.join(INFRASTRUCTURE, file), "utf8");

describe("the Postgres compose files", () => {
  it.each(COMPOSE_FILES)(
    "%s passes the gateway certificate to every build",
    (file) => {
      const text = read(file);

      expect(text).toMatch(
        /\n {2}ca-bundle:\n {4}file: \$\{SSL_CERT_FILE:-\/dev\/null\}\n/u,
      );
      expect(text.match(/^ {4}build:$/gmu)).toHaveLength(
        text.match(/^ {6}secrets:\n {8}- ca-bundle$/gmu)?.length ?? 0,
      );
    },
  );

  it("pushes the extension and local images in one build", () => {
    const [, extension = "", local = ""] =
      /\n {2}persistence:\n(.*?)\n {2}local:\n(.*?)\nsecrets:\n/su.exec(
        read("docker-compose.yml"),
      ) ?? [];

    expect(local).toContain("image: ghcr.io/organizzolini/persistence:local\n");
    // The same build but for the target, and one writer of the shared cache.
    const settings = (service: string): string =>
      service
        .replace(/^.*\bimage: .*\n/u, "")
        .replace(/ *target: \w+\n/u, "")
        .replaceAll(/\n *#.*/gu, "")
        .replace(/\n {6}cache_to:\n {8}- .*/u, "")
        .trim();

    expect(local).toContain("target: local\n");
    expect(local).toContain("cache_to:");
    expect(extension).not.toContain("cache_to:");
    expect(settings(local)).toBe(settings(extension));
  });

  it("leaves publishing to the deployment's push", () => {
    expect(read("../project.json")).not.toContain("docker push");
  });

  it("trusts the certificate only when the secret holds one", () => {
    expect(read("docker/trust-ca-bundle.sh")).toContain(
      "if [ -s /run/secrets/ca-bundle ]; then",
    );
  });

  it.each(["compose-config", "postgres", "postgres-ensure"])(
    "creates the environment file the compose file requires before %s",
    (target) => {
      const { targets } = PROJECT_SCHEMA.parse(
        JSON.parse(read("../project.json")),
      );

      expect(targets[target]?.dependsOn).toStrictEqual([
        "postgres-environment",
      ]);
      expect(targets["postgres-environment"]).toMatchObject({
        options: { command: "test -f .env || cp .env.default .env" },
      });
    },
  );
});
