import { projectDefaults } from "@codebase/configuration/callidescope.config";

/**
 * What lexico is held to, measured rather than assumed.
 *
 * Nine frames from a route down to a rendered form. Nine is also the widest
 * callable: `dispatchFormTransform` routes to one transform per part of
 * speech — verb, noun, adjective, and the rest — so its width is that fixed
 * set of parts of speech rather than a budget to hold down.
 *
 * Measured by a run scoped to this project and its dependency closure, and set
 * **at** what it measured rather than above it: a stack at the limit passes, so
 * this gate is green the day it arrives and the number is a starting point to
 * ratchet down from rather than a target to grow into.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  entryPoints: {
    ...projectDefaults.entryPoints,
    addresses: [
      "projects/lexico/lexico-web/src/routes/__root.tsx#NotFound",
      "projects/lexico/lexico-web/src/routes/__root.tsx#RootComponent",
      "projects/lexico/lexico-web/src/routes/__root.tsx#RootDocument",
      "projects/lexico/lexico-web/src/routes/history.tsx#HistoryPage",
      "projects/lexico/lexico-web/src/routes/index.tsx#IndexPage",
      "projects/lexico/lexico-web/src/routes/library.tsx#LibraryPage",
      "projects/lexico/lexico-web/src/routes/search.tsx#SearchError",
      "projects/lexico/lexico-web/src/routes/search.tsx#SearchPage",
      "projects/lexico/lexico-web/src/routes/texts.$slug.tsx#TextsSlugPage",
    ],
  },
  /**
   * The generated route tree describes a code generator's output rather than
   * anything a person structured, so a depth finding there is not actionable.
   */
  exclude: ["src/graphql/generated/**", "src/routeTree.gen.ts"],
  limits: {
    maximumBreadth: 9,
    maximumDepth: 9,
  },
  render: {
    limits: {
      maximumComponentBreadth: 7,
      maximumComponentDepth: 6,
      maximumDomBreadth: 7,
      maximumDomDepth: 7,
    },
  },
};
