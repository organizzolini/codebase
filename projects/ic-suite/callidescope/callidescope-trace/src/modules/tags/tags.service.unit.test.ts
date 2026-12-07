import path from "node:path";

import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";

import { useTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TagsService as ExportedTagsService } from "../../index";

import { TagsModule } from "./tags.module";
import { TagsService } from "./tags.service";

import type { ProjectProgram } from "../program/program.types";

const JSX_DECLARATIONS = `
  declare namespace JSX {
    interface Element {}
    interface IntrinsicElements { div: unknown; }
  }
`;

const REACT_DECLARATIONS = `
  export type Component = (props: object) => JSX.Element;
  export declare function forwardRef<T extends Component>(component: T): T;
  export declare function lazy<T extends Component>(
    loader: () => Promise<{ default: T }>,
  ): T;
  export declare function memo<T extends Component>(component: T): T;
  export declare const Fragment: Component;
`;

const FIXTURE_FILES = {
  "node_modules/@vendor/ui/index.d.ts": `
    export namespace Dialog {
      export function Root(): JSX.Element;
    }
  `,
  "node_modules/react/index.d.ts": REACT_DECLARATIONS,
  "node_modules/react/jsx-runtime.d.ts": `
    export namespace JSX {
      interface Element {}
      interface IntrinsicElements { div: unknown; }
    }
    export declare const Fragment: unknown;
    export declare function jsx(type: unknown, props: unknown): JSX.Element;
  `,
  "src/components.tsx": `
    export function Card() { return <div />; }
    export class ClassCard { public render() { return <div />; } }
    export const ConstCard = () => <div />;
    export interface InterfaceCard {}
  `,
  "src/index.tsx": `
    import * as React from "react";
    import { forwardRef, lazy, memo } from "react";
    import { Card, Card as card, ClassCard, ConstCard } from "./components";
    import { Dialog } from "@vendor/ui";

    export const intrinsic = <div />;
    export const localFunction = <Card />;
    export const localClass = <ClassCard />;
    export const localConst = <ConstCard />;
    export const localAlias = <card />;
    export const dependencyMember = <Dialog.Root />;
    export const fragment = <></>;
    export const reactFragment = <React.Fragment />;
    export const memoCard = <MemoCard />;
    export const forwardRefCard = <ForwardRefCard />;
    export const lazyCard = <LazyCard />;
    export const anonymousCard = <AnonymousCard />;
    export const nestedCard = <NestedCard />;
    export const nestedLazyCard = <NestedLazyCard />;
    export const emptyMemoCard = <EmptyMemoCard />;
    export const nestedEmptyMemoCard = <NestedEmptyMemoCard />;
    export const emptyLazyCard = <EmptyLazyCard />;
    export const brokenLazyCard = <BrokenLazyCard />;
    export const invalidLazyCard = <InvalidLazyCard />;
    export const voidLazyCard = <VoidLazyCard />;
    export const recursiveCard = <RecursiveCard />;
    export const nestedUnknownCard = <NestedUnknownCard />;
    export const interfaceCard = <InterfaceCard />;
    export const wrappedCard = <WrappedCard />;
    export const unresolved = <MissingComponent />;

    const MemoCard = memo(Card);
    const ForwardRefCard = forwardRef(Card);
    const LazyCard = lazy(() => import("./lazy-component"));
    const AnonymousCard = memo(() => <div />);
    const NestedCard = memo(forwardRef(Card));
    const NestedLazyCard = memo(lazy(() => import("./lazy-component")));
    const EmptyMemoCard = memo();
    const NestedEmptyMemoCard = memo(memo());
    const EmptyLazyCard = lazy();
    const BrokenLazyCard = lazy(() => Promise.resolve({}));
    const InvalidLazyCard = lazy(1);
    const VoidLazyCard = lazy(() => undefined);
    const RecursiveCard = memo(RecursiveCard);
    const NestedUnknownCard = memo(unknownWrapper(Card));
    const WrappedCard = unknownWrapper(Card);
  `,
  "src/jsx.d.ts": JSX_DECLARATIONS,
  "src/lazy-component.tsx": `
    export default function LazyComponent() { return <div />; }
  `,
};

/** Builds a real program so each tag is classified through its type checker. */
function buildProjectProgram(root: string, jsx: ts.JsxEmit): ProjectProgram {
  writeFileTree(root, {
    ...FIXTURE_FILES,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        jsx,
        module: "ESNext",
        moduleResolution: "Bundler",
        target: "ES2022",
      },
      include: ["src/**/*"],
    }),
  });
  const configurationPath = path.join(root, "tsconfig.json");
  const configuration = ts.readJsonConfigFile(configurationPath, (fileName) =>
    ts.sys.readFile(fileName),
  );
  const parsed = ts.parseJsonSourceFileConfigFileContent(
    configuration,
    ts.sys,
    root,
    undefined,
    configurationPath,
  );
  const program = ts.createProgram({
    options: parsed.options,
    rootNames: parsed.fileNames,
  });

  return {
    checker: program.getTypeChecker(),
    ownedFilePaths: new Set(parsed.fileNames),
    program,
    project: {
      configurationPath,
      hasPackageManifest: true,
      name: "example",
      root: ".",
    },
  };
}

function findTag(
  program: ts.Program,
  root: string,
  tagName: string,
): ts.JsxFragment | ts.JsxOpeningLikeElement {
  const sourceFile = program.getSourceFile(path.join(root, "src/index.tsx"));

  if (sourceFile === undefined) {
    throw new Error("The JSX fixture source file was not part of the program");
  }

  let result: ts.JsxFragment | ts.JsxOpeningLikeElement | undefined;

  const visit = (node: ts.Node): void => {
    if (tagName === "<>" && ts.isJsxFragment(node)) {
      result = node;
    } else if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(sourceFile) === tagName
    ) {
      result = node;
    }

    if (result === undefined) {
      ts.forEachChild(node, visit);
    }
  };

  visit(sourceFile);

  if (result === undefined) {
    throw new Error(`The JSX fixture does not contain <${tagName}>`);
  }

  return result;
}

describe(TagsService, () => {
  let service: TagsService;
  let fixture: ProjectProgram;
  let reactJsxFixture: ProjectProgram;
  const preserveRoot = useTemporaryDirectory("callidescope-tags-preserve");
  const reactJsxRoot = useTemporaryDirectory("callidescope-tags-react-jsx");

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(TagsService, {
      imports: [TagsModule],
    }));
    [fixture, reactJsxFixture] = [
      buildProjectProgram(preserveRoot(), ts.JsxEmit.Preserve),
      buildProjectProgram(reactJsxRoot(), ts.JsxEmit.ReactJSX),
    ];
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TagsService, {
      imports: [TagsModule],
    });

    expect(instance).toBeInstanceOf(TagsService);
    expect(ExportedTagsService).toBe(TagsService);
  });

  it("classifies an intrinsic tag as a DOM element", () => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "div"),
    });

    expect(result.kind).toBe("dom-element");
    expect(result.targetDeclaration).toBeUndefined();
  });

  it.each([
    ["Card", "function Card()"],
    ["ClassCard", "class ClassCard"],
    ["ConstCard", "ConstCard = () =>"],
  ])("classifies the local %s declaration as a component", (tagName, text) => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), tagName),
    });

    expect(result.kind).toBe("component");
    expect(result.targetDeclaration?.getText()).toContain(text);
  });

  it("requires a declaration for a classified component", () => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "Card"),
    });

    if (result.kind !== "component") {
      throw new Error("Expected Card to be classified as a component");
    }

    const declaration: ts.Declaration = result.targetDeclaration;

    expect(declaration.getText()).toContain("function Card()");
  });

  it("classifies a lowercase imported alias as a component", () => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "card"),
    });

    expect(result.kind).toBe("component");
    expect(result.targetDeclaration?.getText()).toContain("function Card()");
  });

  it("classifies a dependency member tag as vendored", () => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "Dialog.Root"),
    });

    expect(result.kind).toBe("vendored-component");
  });

  it("classifies an unresolved component as vendored", () => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "MissingComponent"),
    });

    expect(result.kind).toBe("vendored-component");
  });

  it("classifies fragments as fragments", () => {
    const fragment = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "<>"),
    });
    const reactFragment = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "React.Fragment"),
    });

    expect(fragment.kind).toBe("fragment");
    expect(reactFragment.kind).toBe("fragment");
  });

  it.each([
    {
      declarationText: "function Card()",
      tagName: "MemoCard",
      wrapper: "memo",
    },
    {
      declarationText: "function Card()",
      tagName: "ForwardRefCard",
      wrapper: "forwardRef",
    },
    {
      declarationText: "function LazyComponent()",
      tagName: "LazyCard",
      wrapper: "lazy",
    },
    {
      declarationText: "() => <div />",
      tagName: "AnonymousCard",
      wrapper: "memo",
    },
    {
      declarationText: "function Card()",
      tagName: "NestedCard",
      wrapper: "memo",
    },
  ])(
    "unwraps the $wrapper component to its declaration",
    ({ declarationText, tagName }) => {
      const result = service.classifyTag({
        checker: fixture.checker,
        element: findTag(fixture.program, preserveRoot(), tagName),
      });

      expect(result.kind).toBe("component");
      expect(result.targetDeclaration?.getText()).toContain(declarationText);
    },
  );

  it.each([
    "EmptyMemoCard",
    "NestedEmptyMemoCard",
    "EmptyLazyCard",
    "BrokenLazyCard",
    "InvalidLazyCard",
    "VoidLazyCard",
    "RecursiveCard",
    "NestedUnknownCard",
    "InterfaceCard",
  ])("leaves an unresolved %s as a vendored component", (tagName) => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), tagName),
    });

    expect(result.kind).toBe("vendored-component");
    expect(result.targetDeclaration).toBeUndefined();
  });

  it("resolves lazy components nested inside another React wrapper", () => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "NestedLazyCard"),
    });

    expect(result.kind).toBe("component");
    expect(result.targetDeclaration?.getText()).toContain(
      "function LazyComponent()",
    );
  });

  it("keeps local calls to non-React wrappers as component declarations", () => {
    const result = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "WrappedCard"),
    });

    expect(result.kind).toBe("component");
    expect(result.targetDeclaration?.getText()).toContain("WrappedCard");
  });

  it("classifies the same component with each project's JSX setting", () => {
    const preserveResult = service.classifyTag({
      checker: fixture.checker,
      element: findTag(fixture.program, preserveRoot(), "Card"),
    });
    const reactJsxResult = service.classifyTag({
      checker: reactJsxFixture.checker,
      element: findTag(reactJsxFixture.program, reactJsxRoot(), "Card"),
    });

    expect(preserveResult.kind).toBe("component");
    expect(reactJsxResult.kind).toBe(preserveResult.kind);
    expect(reactJsxResult.targetDeclaration?.getText()).toBe(
      preserveResult.targetDeclaration?.getText(),
    );
  });
});
