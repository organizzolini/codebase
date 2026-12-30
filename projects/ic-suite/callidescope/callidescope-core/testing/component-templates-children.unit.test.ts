import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComponentTemplatesService } from "../src/modules/callidescope/modules/graph/modules/component-templates/component-templates.service";
import { TagsService } from "../src/modules/callidescope/modules/graph/modules/component-templates/modules/tags/tags.service";

import { collectComponentTemplate } from "./component-templates";
import { ANALYSIS_MODULES } from "./modules";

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
  ): ReturnType<typeof collectComponentTemplate> {
    return collectComponentTemplate({ displayName, service, source });
  }

  it("records the node containing children and preserves fragments", () => {
    const { template } = collectTemplate(
      `
        function Example({ children }: { children: unknown }) {
          return <><main>{children}</main></>;
        }
      `,
      "Example",
    );

    expect(template?.roots[0]?.kind).toBe("fragment");
    expect(template?.roots[0]?.children[0]?.tagName).toBe("main");
    expect(template?.childrenSlot).toBe(template?.roots[0]?.children[0]);
  });

  it("records props.children under its owning node", () => {
    const { template } = collectTemplate(
      `
        function Example(props: { children: unknown }) {
          return <main>{props.children}</main>;
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBe(template?.roots[0]);
  });

  it("records children passed through the children attribute", () => {
    const { template } = collectTemplate(
      `
        function Example({ children }: { children: unknown }) {
          return <main children={children} />;
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBe(template?.roots[0]);
  });

  it("keeps the first children slot when children appear more than once", () => {
    const { template } = collectTemplate(
      `
        function Example({ children }: { children: unknown }) {
          return <><main>{children}</main><aside>{children}</aside></>;
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBe(template?.roots[0]?.children[0]);
  });

  it("records children passed directly at the component root", () => {
    const { template } = collectTemplate(
      `
        function Example({ children, condition }: {
          children: unknown;
          condition: boolean;
        }) {
          return condition ? children : <main />;
        }
      `,
      "Example",
    );

    expect(template?.roots[0]?.children[1]?.children[0]?.tagName).toBe("main");
    expect(template?.childrenSlot).toBe(template?.roots[0]?.children[0]);
  });

  it("records children returned directly when callback JSX is present", () => {
    const { template } = collectTemplate(
      `
        function Example({ children }: { children: unknown }) {
          const fallback = () => <main />;
          return children;
        }
      `,
      "Example",
    );

    expect(template?.roots[0]?.tagName).toBe("main");
    expect(template?.childrenSlot).toBe("root");
  });

  it("records children in a root logical branch", () => {
    const { template } = collectTemplate(
      `
        function Page() { return <article />; }
        function Example({ children }: { children: unknown }) {
          return children && <Page />;
        }
      `,
      "Example",
    );

    expect(template?.roots[0]?.children[1]?.children[0]?.tagName).toBe("Page");
    expect(template?.childrenSlot).toBe(template?.roots[0]?.children[0]);
  });

  it("records children through logical branches in either operand", () => {
    const { collection } = collectTemplate(
      `
        function AndExample({ children }: { children: unknown }) {
          return children && <i />;
        }
        function OrExample({ children }: { children: unknown }) {
          return <b /> || children;
        }
        function NullishExample({ children }: { children: unknown }) {
          return children ?? <u />;
        }
      `,
      "AndExample",
    );
    const templates = ["AndExample", "OrExample", "NullishExample"].map(
      (displayName) => {
        const callable = [...collection.byId.values()].find(
          (candidate) => candidate.node.displayName === displayName,
        );

        if (callable === undefined) {
          throw new Error(`Missing callable ${displayName} in fixture`);
        }

        return service.collectTemplate({ callable, collection });
      },
    );

    expect(templates[0]?.childrenSlot).toBe(
      templates[0]?.roots[0]?.children[0],
    );
    expect(templates[1]?.childrenSlot).toBe(
      templates[1]?.roots[0]?.children[1],
    );
    expect(templates[2]?.childrenSlot).toBe(
      templates[2]?.roots[0]?.children[0],
    );
  });

  it("records children nested under an element through a logical branch", () => {
    const { template } = collectTemplate(
      `
        function Page() { return <article />; }
        function Example({ children }: { children: unknown }) {
          return <main>{children && <Page />}</main>;
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBe(
      template?.roots[0]?.children[0]?.children[0],
    );
  });

  it("tracks children through parenthesized conditional branches", () => {
    const { template } = collectTemplate(
      `
        function Example({ children, condition }: {
          children: unknown;
          condition: boolean;
        }) {
          return (((condition ? (children) : <main />)));
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBe(template?.roots[0]?.children[0]);
  });

  it("tracks children through nested logical and conditional branches", () => {
    const { template } = collectTemplate(
      `
        function Example({ children, condition }: {
          children: unknown;
          condition: boolean;
        }) {
          return condition ? (children && <main />) : null;
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBe(
      template?.roots[0]?.children[0]?.children[0]?.children[0],
    );
  });

  it("does not treat a children condition as a children slot", () => {
    const { template } = collectTemplate(
      `
        function Example({ children }: { children: unknown }) {
          return children ? <main /> : null;
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBeUndefined();
  });

  it("does not treat children in a non-children attribute as a slot", () => {
    const { template } = collectTemplate(
      `
        function Example({ children, show }: { children: unknown; show: boolean }) {
          return <main key={show ? children : "empty"} />;
        }
      `,
      "Example",
    );

    expect(template?.childrenSlot).toBeUndefined();
  });

  it("does not treat a JSX tag named children as a children slot", () => {
    const { template } = collectTemplate(
      "function Example() { return <children />; }",
      "Example",
    );

    expect(template?.roots[0]?.tagName).toBe("children");
    expect(template?.childrenSlot).toBeUndefined();
  });
});
