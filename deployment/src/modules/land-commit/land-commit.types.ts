// 🏷️ Types

/** Landed, left to a later merge's run, or to be tried again. */
export type LandOutcome = "conflicted" | "landed" | "retry" | "unreleased";

/** How the release of `main`'s tip stands. */
export type ReleaseState = "failed" | "finished" | "running";
