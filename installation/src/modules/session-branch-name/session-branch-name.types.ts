// 🏷️ Types

/** The rules `validate-branch-name.config.cjs` declares, as this check reads them. */
export interface BranchNameRules {
  /** The text printed for a branch that breaks the pattern. */
  readonly errorMessage: string;
  readonly pattern: RegExp;
}

/** The current branch's name verdict. No branch is its own answer. */
export type SessionBranchNameResult =
  | { readonly errorMessage: string; readonly kind: "non-compliant" }
  | { readonly kind: "compliant" }
  | { readonly kind: "no-branch" };
