// 🏷️ Types

import type { RenderNodeKind } from "@callidescope/core";
import type ts from "typescript";

/** Arguments for classifying one JSX element using its owning program's checker. */
export interface ClassifyTagArguments {
  readonly checker: ts.TypeChecker;
  readonly element: ts.JsxFragment | ts.JsxOpeningLikeElement;
}

/** The resolved render kind and, for traced components, its declaration. */
export interface TagClassification {
  readonly kind: RenderNodeKind;
  readonly targetDeclaration: ts.Declaration | undefined;
}
