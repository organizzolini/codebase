import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The parts of a Docker configuration a temporary copy changes. */
export const DOCKER_CONFIG_SCHEMA = z.looseObject({
  auths: z.record(z.string(), z.unknown()).optional(),
  credHelpers: z.unknown().optional(),
  credsStore: z.unknown().optional(),
});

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

/** Milliseconds a build may take; a cold one takes about an hour. */
export const BUILD_TIMEOUT = 5_400_000;

/** Milliseconds looking for the image may take. */
export const IMAGE_CHECK_TIMEOUT = 10_000;

/** The signed-in Docker configuration's folder, under home. */
export const LOGIN_FOLDER_PATH = ".local/state/local-services-docker";

/** Milliseconds signing in may take. */
export const LOGIN_TIMEOUT = 120_000;

/** Milliseconds pulling the image may take. */
export const PULL_TIMEOUT = 1_800_000;

/** Makes Nx print a task's output as it comes, not when done. */
export const STREAMED_OUTPUT = "--output-style=stream";
