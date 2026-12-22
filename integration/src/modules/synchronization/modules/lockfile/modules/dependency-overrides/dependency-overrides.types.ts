// 🏷️ Types

/** What one refresh changed in `pnpm-workspace.yaml`. */
export interface DependencyOverridesRefresh {
  /** Override selectors an advisory now calls for. */
  readonly added: string[];
  /** Versions pnpm let through the release-age cooldown to patch an advisory. */
  readonly exempted: string[];
  /** Override selectors no advisory needs any longer. */
  readonly removed: string[];
  /** Patch files left unused, and no longer listed, by the removed overrides. */
  readonly unpatched: string[];
}

/** An override, patch, or package key; a package's range is its version. */
export interface PackageSelector {
  readonly key: string;
  readonly name: string;
  readonly range: string;
}

/** Selectors by the section of `pnpm-workspace.yaml` that holds them. */
export type SectionSelectors = Readonly<
  Record<"overrides" | "patchedDependencies", PackageSelector[]>
>;
