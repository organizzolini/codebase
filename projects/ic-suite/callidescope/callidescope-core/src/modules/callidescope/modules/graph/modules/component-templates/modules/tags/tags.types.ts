// 🏷️ Types

import type { ReactNodeKind } from "@callidescope/interface";
import type ts from "typescript";

/** Arguments for classifying one JSX element using its owning program's checker. */
export interface ClassifyTagArguments {
  readonly checker: ts.TypeChecker;
  readonly element: ts.JsxFragment | ts.JsxOpeningLikeElement;
}

/** Declarations that tag classification can resolve as components. */
export type ReactComponentDeclaration =
  | ts.ArrowFunction
  | ts.ClassDeclaration
  | ts.FunctionDeclaration
  | ts.FunctionExpression
  | ts.VariableDeclaration;

/** The resolved React node kind and, for traced components, its declaration. */
export type TagClassification =
  | {
      readonly kind: "component";
      readonly targetDeclaration: ReactComponentDeclaration;
    }
  | {
      readonly kind: Exclude<ReactNodeKind, "component">;
      readonly targetDeclaration: undefined;
    };
