// 🔐 Private Constants

// 🔑 Public Constants

/** The shared image build files no application depends on. */
export const IMAGE_BUILD_PATHS = ["infrastructure/docker/application"];

/** The Compose file only an image-building project has. */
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
