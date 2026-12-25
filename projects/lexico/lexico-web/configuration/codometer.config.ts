import {
  clientInputs,
  codometerConfiguration,
  directoryLimits,
} from "@codebase/configuration/codometer.config";

/**
 * What this application is measured by.
 *
 * It overrides `inputs` because its build does not compile to one tree: the
 * shared inputs partition what the browser downloads rather than overlapping, so
 * the totals in the pull request report add up. The entry chunk is what every
 * visitor downloads, and the route chunks are what they download on navigation.
 * The build's `dist/server` only draws the shell and is never shipped, so it is
 * not measured. Measuring only the entry chunk — as this configuration once did
 * — reported 120 KB of a 372 KB build. A single derived `**\/*.js` target would
 * also miss the CSS entirely.
 *
 * Everything else — the convention counters, the Python command — is spread in
 * from the shared configuration rather than restated. Before this file did so it
 * replaced that configuration outright, and silently reported none of them.
 *
 * Every limit is a rung on the ladder the workspace configuration describes,
 * and each one sits two rungs above the value that used to gate it. None of
 * them is a budget anybody designed: the entry chunk measures 124 KB against
 * 384, and the CSS measures 16 KB against 48. Read them as ceilings that catch
 * runaway growth rather than as sizes anyone is aiming at.
 */
export default {
  ...codometerConfiguration,
  inputs: clientInputs,
  limits: [
    ...directoryLimits,
    { metric: "Client entry JavaScript.size", value: "384 KB" },
    { metric: "Client route JavaScript.size", value: "260 KB" },
    { metric: "Client CSS.size", value: "48 KB" },
  ],
};
