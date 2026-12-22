import { codometerConfiguration } from "./codometer.config.js";

/**
 * What `@codometer/nx` measures a project with when it holds no
 * `configuration/codometer.config.ts` of its own. A project with its own
 * inputs, limits or exclusions declares that file instead.
 */
export default codometerConfiguration;
