// 🏷️ Types

import type { CodependixBoundaryRule } from "@codependix/interface";

/** Each level's rules, empty when unset, so callers need not check. */
export interface ResolvedCodependixBoundariesConfiguration {
  fileImports: ResolvedCodependixFileImportsBoundariesConfiguration;
  nestjsModules: CodependixBoundaryRule[];
  nxProjects: CodependixBoundaryRule[];
}

/** `fileImports`'s rules, resolved so both languages always resolve to a list. */
export interface ResolvedCodependixFileImportsBoundariesConfiguration {
  python: CodependixBoundaryRule[];
  typescript: CodependixBoundaryRule[];
}
