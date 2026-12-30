import type { CodometerConfiguration } from "@codometer/interface";

// See the [python guide](./README.md).
/** A wrong interpreter fails the input, naming what to set. */
const codometerConfiguration: CodometerConfiguration = {
  format: "markdown",
  python: { command: "python-that-is-not-installed" },
};

export default codometerConfiguration;
