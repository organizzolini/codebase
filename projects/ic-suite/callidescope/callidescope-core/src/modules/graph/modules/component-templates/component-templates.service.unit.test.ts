import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { collectComponentTemplate as buildComponentTemplateFixture } from "../../../../../testing/component-templates";
import { ANALYSIS_MODULES } from "../../../../../testing/modules";
import { ComponentTemplatesService as ExportedComponentTemplatesService } from "../../../../index";

import { ComponentTemplatesService } from "./component-templates.service";
import { TagsService } from "./modules/tags/tags.service";

describe(ComponentTemplatesService, () => {
  let service: ComponentTemplatesService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ComponentTemplatesService, {
      imports: [...ANALYSIS_MODULES],
      providers: [TagsService],
    });
    service = instance;
  });

  function collectTemplate(
    source: string,
    displayName: string,
    additionalFiles: Record<string, string> = {},
  ): ReturnType<typeof buildComponentTemplateFixture> {
    return buildComponentTemplateFixture({
      additionalFiles,
      displayName,
      service,
      source,
    });
  }

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ComponentTemplatesService, {
      imports: [...ANALYSIS_MODULES],
      providers: [TagsService],
    });

    expect(instance).toBeInstanceOf(ComponentTemplatesService);
    expect(ExportedComponentTemplatesService).toBe(ComponentTemplatesService);
  });

  it("nests a component below its containing element", () => {
    const { collection, template } = collectTemplate(
      `
        function Page() { return <article />; }
        function Layout() { return <section><Page /></section>; }
      `,
      "Layout",
    );

    expect(template?.roots[0]?.tagName).toBe("section");
    expect(template?.roots[0]?.children[0]?.tagName).toBe("Page");
    expect(template?.roots[0]?.children[0]?.targetId).toBe(
      [...collection.byId.values()].find(
        (callable) => callable.node.displayName === "Page",
      )?.node.id,
    );
  });

  it("omits a target missing from the collected callable set", () => {
    const { collection, template } = collectTemplate(
      `
        function Page() { return <article />; }
        function Example() { return <Page />; }
      `,
      "Example",
    );
    const targetId = template?.roots[0]?.targetId;

    if (targetId === undefined) {
      throw new Error("Missing traced component target");
    }

    const byId = new Map(collection.byId);
    byId.delete(targetId);
    const partialCollection = { ...collection, byId };
    const example = [...partialCollection.byId.values()].find(
      ({ node }) => node.displayName === "Example",
    );

    if (example === undefined) {
      throw new Error("Missing Example callable in fixture");
    }

    const partialTemplate = service.collectTemplate({
      callable: example,
      collection: partialCollection,
    });

    expect(partialTemplate?.roots[0]?.targetId).toBeUndefined();
  });

  it("resolves component ids across source files", () => {
    const { collection, template } = collectTemplate(
      `
        import { Page } from "./page";
        function Layout() { return <section><Page /></section>; }
      `,
      "Layout",
      {
        "packages/example/src/page.tsx":
          "export function Page() { return <article />; }",
      },
    );

    expect(template?.roots[0]?.children[0]?.targetId).toBe(
      [...collection.byId.values()].find(
        (callable) => callable.node.displayName === "Page",
      )?.node.id,
    );
  });

  it("collects expression-bodied component callables", () => {
    const { collection, template } = collectTemplate(
      `
        const ArrowPage = () => <article />;
        const FunctionPage = function FunctionPage() {
          return <section />;
        };
        function Example() {
          return <main><ArrowPage /><FunctionPage /></main>;
        }
      `,
      "Example",
    );
    const arrowPage = [...collection.byId.values()].find(
      ({ node }) => node.displayName === "ArrowPage",
    );
    const functionPage = [...collection.byId.values()].find(
      ({ node }) => node.displayName === "FunctionPage",
    );
    const arrowTemplate =
      arrowPage === undefined
        ? undefined
        : service.collectTemplate({
            callable: arrowPage,
            collection,
          });

    expect(template?.roots[0]?.children[0]?.targetId).toBe(arrowPage?.node.id);
    expect(template?.roots[0]?.children[1]?.targetId).toBe(
      functionPage?.node.id,
    );
    expect(arrowTemplate?.roots[0]?.tagName).toBe("article");
  });

  it("leaves class expressions without component methods unresolved", () => {
    const { collection, template } = collectTemplate(
      `
        const ClassPage = class {
          render() { return <article />; }
        };
        class MissingComponent {
          other() { return null; }
        }
        function Example() {
          return <main><ClassPage /><MissingComponent /></main>;
        }
      `,
      "Example",
    );
    const classTargetId = template?.roots[0]?.children[0]?.targetId;
    const classTarget =
      classTargetId === undefined
        ? undefined
        : collection.byId.get(classTargetId);

    expect(classTarget?.declaration.getText()).toContain("render()");
    expect(template?.roots[0]?.children[1]?.targetId).toBeUndefined();
  });

  it("leaves component values without callable initializers unresolved", () => {
    const { template } = collectTemplate(
      `
        declare const UninitializedPage: any;
        const ValuePage: any = {};
        function Example() {
          return <main><UninitializedPage /><ValuePage /></main>;
        }
      `,
      "Example",
    );

    expect(
      template?.roots[0]?.children.map(({ targetId }) => targetId),
    ).toStrictEqual([undefined, undefined]);
  });

  it("includes both branches of a conditional expression", () => {
    const { template } = collectTemplate(
      `
        function First() { return <i />; }
        function Second() { return <b />; }
        function Example(condition: boolean) {
          return condition ? <First /> : <Second />;
        }
      `,
      "Example",
    );

    expect(
      template?.roots[0]?.children.map((branch) => branch.children[0]?.tagName),
    ).toStrictEqual(["First", "Second"]);
    expect(template?.childrenSlot).toBeUndefined();
  });

  it("collects JSX in a conditional's callback as well as both alternatives", () => {
    const { template } = collectTemplate(
      `
        function Vendor() { return <i />; }
        function First() { return <b />; }
        function Second() { return <u />; }
        function Example(items: number[]) {
          return <main>{items.some(() => <Vendor />) ? <First /> : <Second />}</main>;
        }
      `,
      "Example",
    );

    expect(
      template?.roots[0]?.children.map(({ tagName }) => tagName),
    ).toContain("Vendor");
    expect(
      template?.roots[0]?.children
        .find((child) => child.alternatives === true)
        ?.children.map((branch) => branch.children[0]?.tagName),
    ).toStrictEqual(["First", "Second"]);
  });

  it("includes JSX from every logical operand", () => {
    const { template } = collectTemplate(
      `
        function One() { return <i />; }
        function Two() { return <b />; }
        function Three() { return <u />; }
        function Four() { return <em />; }
        function Five() { return <strong />; }
        function Six() { return <small />; }
        function Example() {
          return <main>
            {<One /> && <Two />}
            {<Three /> ?? <Four />}
            {<Five /> || <Six />}
          </main>;
        }
      `,
      "Example",
    );

    expect(
      template?.roots[0]?.children.flatMap((alternative) =>
        alternative.children.map((branch) => branch.children[0]?.tagName),
      ),
    ).toStrictEqual(["One", "Two", "Three", "Four", "Five", "Six"]);
  });

  it("collects callback JSX below the enclosing element", () => {
    const { template } = collectTemplate(
      `
        function Row() { return <li />; }
        function Example(items: readonly number[]) {
          return <ul>{items.map((children) => <Row key={children} />)}</ul>;
        }
      `,
      "Example",
    );

    expect(template?.roots[0]?.tagName).toBe("ul");
    expect(
      template?.roots[0]?.children.map(({ tagName }) => tagName),
    ).toStrictEqual(["Row"]);
    expect(template?.childrenSlot).toBeUndefined();
  });

  it("does not treat a callback parameter as the component's children slot", () => {
    const { template } = collectTemplate(
      `
        function Row() { return <li />; }
        function Example(items: readonly string[]) {
          return <ul>{items.map((children) => <Row>{children}</Row>)}</ul>;
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBeUndefined();
  });

  it("nests JSX passed in a property below the receiving element", () => {
    const { template } = collectTemplate(
      `
        function Spinner() { return <i />; }
        function Fallback() { return <section />; }
        function Example() {
          return <Fallback fallback={<Spinner />} />;
        }
      `,
      "Example",
    );

    expect(template?.roots[0]?.tagName).toBe("Fallback");
    expect(
      template?.roots[0]?.children.map(({ tagName }) => tagName),
    ).toStrictEqual(["Spinner"]);
  });

  it("maps class component tags to their callable", () => {
    const { collection, template } = collectTemplate(
      `
        class ClassPage {
          render() { return <article />; }
        }
        function Example() { return <ClassPage />; }
      `,
      "Example",
    );
    const componentCallable = [...collection.byId.values()].find(
      ({ node }) => node.displayName === "ClassPage.render",
    );

    expect(template?.roots[0]?.targetId).toBe(componentCallable?.node.id);
  });

  it("returns undefined when a callable contains no JSX", () => {
    const { template } = collectTemplate(
      "function Example() { return null; }",
      "Example",
    );

    expect(template).toBeUndefined();
  });

  it("returns undefined for a callable declaration that has no body", () => {
    const { collection } = collectTemplate(
      `
        abstract class AbstractPage {
          abstract render(): unknown;
        }
        function Example() { return <main />; }
      `,
      "Example",
    );
    const example = [...collection.byId.values()].find(
      ({ node }) => node.displayName === "Example",
    );

    if (example === undefined) {
      throw new Error("Missing Example callable in fixture");
    }

    const sourceFile = example.projectProgram.program
      .getSourceFiles()
      .find((file) => file.fileName.endsWith("/components.tsx"));

    if (sourceFile === undefined) {
      throw new Error("Missing fixture source file");
    }

    let methodWithoutBody: ts.MethodDeclaration | undefined;
    const visit = (node: ts.Node): void => {
      if (ts.isMethodDeclaration(node) && node.body === undefined) {
        methodWithoutBody = node;
        return;
      }

      node.forEachChild(visit);
    };

    visit(sourceFile);

    if (methodWithoutBody === undefined) {
      throw new Error("Missing method without a body in fixture");
    }

    expect(
      service.collectTemplate({
        callable: { ...example, declaration: methodWithoutBody },
        collection,
      }),
    ).toBeUndefined();
  });
});
