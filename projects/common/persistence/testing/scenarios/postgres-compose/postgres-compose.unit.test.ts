import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { z } from "zod";

const INFRASTRUCTURE = path.resolve(
  import.meta.dirname,
  "../../../infrastructure",
);

const WORKSPACE = path.resolve(INFRASTRUCTURE, "../../../..");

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
        /\n {2}ca-bundle:\n {4}file: \$\{SSL_CERT_FILE:-\S+\}\n/u,
      );
      // A build names the secret itself, or takes it with the shared settings.
      expect(text.match(/^ {4}build:/gmu)).toHaveLength(
        text.match(/^ {6}(?:secrets:\n {8}- ca-bundle|<<: \*build)$/gmu)
          ?.length ?? 0,
      );
    },
  );

  // The release's build refuses to read any file outside the workspace.
  it.each(COMPOSE_FILES)(
    "%s defaults the certificate to an empty file of the workspace",
    (file) => {
      const [, fallback = ""] =
        /\$\{SSL_CERT_FILE:-(\S+)\}/u.exec(read(file)) ?? [];
      const certificate = path.resolve(
        INFRASTRUCTURE,
        path.dirname(file),
        fallback,
      );

      expect(path.relative(WORKSPACE, certificate)).not.toMatch(/^\.\./u);
      expect(fs.statSync(certificate)).toMatchObject({ size: 0 });
    },
  );

  it("pushes the extension and local images in one build", () => {
    const text = read("docker-compose.yml");

    expect(text).toContain(
      "image: ghcr.io/organizzolini/persistence:local\n    build:\n      <<: *build\n      target: local\n",
    );
    // Two writers of the shared cache would overwrite each other.
    expect(text.match(/cache_to:/gu)).toHaveLength(1);
  });

  it("leaves the released tags to the deployment's push", () => {
    expect(read("../project.json")).not.toContain("docker push");
    // CI's own push names the Docker files' Git tree, a tag no release writes.
    expect(
      read("../scripts/publish-postgres-image.sh").match(/docker push .+/gu),
    ).toStrictEqual(['docker push "${repository}:postgres-${tree}"']);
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
