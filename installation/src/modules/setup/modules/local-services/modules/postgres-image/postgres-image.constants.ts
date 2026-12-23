// 🔐 Private Constants

// 🔑 Public Constants

/** Where an image build writes its output, under home. */
export const IMAGE_BUILD_LOG_PATH = ".local/state/postgres-image-build.log";

/** The image the compose file runs. */
export const POSTGRES_IMAGE = "persistence-postgres:local";

/** The Nx target that builds the image without the registry's cache. */
export const POSTGRES_IMAGE_BUILD_TARGET = "persistence:postgres-image:build";

/** The Nx target that builds the image from the registry's cache. */
export const POSTGRES_IMAGE_CI_TARGET = "persistence:postgres-image:ci";

/** The Nx target that pulls the published image. */
export const POSTGRES_IMAGE_PULL_TARGET = "persistence:postgres-image:pull";

/** The registry that holds the published image and its build cache. */
export const REGISTRY = "ghcr.io";

/** Entries of the real Docker configuration a temporary one still needs. */
export const SHARED_DOCKER_CONFIG_ENTRIES = [
  "buildx",
  "cli-plugins",
  "contexts",
];
