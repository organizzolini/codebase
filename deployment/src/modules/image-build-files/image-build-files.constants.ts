// ♟️ Constants

/**
 * The paths every image is built from that belong to no application: a change
 * under one reaches no application in the project graph, so it patch-bumps
 * every image by hand.
 */
export const IMAGE_BUILD_PATHS = ["infrastructure/docker/application"];

/** The Compose file only a project that builds an image has, beside its Helm values. */
export const IMAGE_COMPOSE_FILE = "infrastructure/docker-compose.yml";

/** Reports an image bumped because its shared build files changed. */
export const bumpedMessage = (
  project: string,
  from: string,
  to: string,
): string =>
  `🐳 ${project} ${from} → ${to}: the image build files changed since ${project}@${from}`;

/** Reports a manifest with no version line to rewrite. */
export const noVersionLineMessage = (project: string): string =>
  `❌ Cannot find the version of ${project} to bump`;
