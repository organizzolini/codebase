import { z } from "zod";

// ♟️ Constants

/** What a release version looks like. */
export const VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[\w.\-]+)?$/v;

/** The Nx call that pushes every image whose version the registry lacks. */
export const PUSH_IMAGES_ARGUMENTS = [
  "exec",
  "nx",
  "run-many",
  "--target=docker",
  "--configuration=push",
  "--parallel=1",
  "--nxBail",
];

/** Every project-owned Helm values file, which semantic-release also commits. */
export const VALUES_GLOB = "projects/*/*/infrastructure/helm-values.yaml";

/** The tag of a project whose release builds and pushes its image. */
export const IMAGE_PROJECT_TAG = "container:image";

/** The part of a `project.json` this command reads. */
export const projectSchema = z.looseObject({
  tags: z.array(z.string()).default([]),
});

/** Where this repository's images live. */
export const IMAGE_REPOSITORY_PREFIX = "ghcr.io/organizzolini/";

/** Reports a version that cannot be a release's. */
export const invalidVersionMessage = (version: string): string =>
  `❌ "${version}" is not a release version`;

/** Reports a workspace whose values files name no image. */
export const NO_IMAGES_MESSAGE = `❌ No Helm values file sets image.repository under ${IMAGE_REPOSITORY_PREFIX}`;
