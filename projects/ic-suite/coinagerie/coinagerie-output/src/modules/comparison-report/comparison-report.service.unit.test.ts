import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComparisonReportService } from "./comparison-report.service";
import { ComparisonLayoutModule } from "./modules/comparison-layout/comparison-layout.module";
import { CreatedRowsModule } from "./modules/created-rows/created-rows.module";
import { MovedRowsModule } from "./modules/moved-rows/moved-rows.module";

import type { CoinagerieComparison, WordListing } from "@coinagerie/interface";

const DEPENDENCIES = {
  imports: [ComparisonLayoutModule, CreatedRowsModule, MovedRowsModule],
};

const NOTHING: CoinagerieComparison = {
  created: [],
  deleted: [],
  moved: [],
  redefined: [],
};

/** A created word, under one definition. */
function created(
  word: string,
  definition: string,
  alsoIn: string[] = [],
): CoinagerieComparison["created"][number] {
  return { alsoIn, listings: [listing(definition, "app")], word };
}

/** One definition and the projects that give it. */
function listing(definition: string, ...projects: string[]): WordListing {
  return { definition, projects };
}

/** A name of a number, in letters only, so no two read alike. */
function numbered(index: number): string {
  return `word${String(index).padStart(3, "0")}`;
}

describe(ComparisonReportService, () => {
  let service: ComparisonReportService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      ComparisonReportService,
      DEPENDENCIES,
    ));
  });

  /** The report of the parts given, the rest empty. */
  function render(
    parts: Partial<CoinagerieComparison>,
    maximumCharacters?: number,
  ): string | undefined {
    return service.render({
      comparison: { ...NOTHING, ...parts },
      maximumCharacters,
    });
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ComparisonReportService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(ComparisonReportService);
  });

  it("renders nothing for an empty comparison", () => {
    expect(render({})).toBe("");
  });

  it("counts first, then lists moved, redefined, created and deleted", () => {
    const report = render({
      created: [
        created("alpha", "First.", ["lib"]),
        created("beta", ""),
        created("gamma", ""),
      ],
      deleted: [
        { listings: [listing("Old.", "app", "lib")], word: "delta" },
        { listings: [listing("", "app", "lib")], word: "epsilon" },
      ],
      moved: [
        {
          after: [listing("Kept.", "home")],
          before: [listing("Kept.", "app", "lib")],
          word: "kappa",
        },
        {
          after: [listing("", "home")],
          before: [listing("", "app", "lib")],
          word: "lambda",
        },
        {
          after: [listing("Together.", "home")],
          before: [listing("Collect.", "app"), listing("", "lib")],
          word: "mu",
        },
      ],
      redefined: [
        { after: "", before: "Was.", projects: ["app", "lib"], word: "nu" },
      ],
    });

    expect(report).toBe(
      [
        "## 🪙 Coinagerie",
        "**Words:** 3 moved · 1 redefined · 3 created (2 undefined) · 2 deleted",
        "### Moved",
        [
          "- `app`, `lib` → `home`: **kappa**",
          "- `app`, `lib` → `home` (undefined): **lambda**",
          "- **mu**: `app`, `lib` → `home`",
          "  - before (`app`): Collect.",
          "  - before (`lib`): _undefined_",
          "  - after: Together.",
        ].join("\n"),
        "### Redefined",
        [
          "- **nu** in `app`, `lib`:",
          "  - before: Was.",
          "  - after: _undefined_",
        ].join("\n"),
        "### Created",
        "- `app` (undefined): **beta**, **gamma**",
        "- **alpha** in `app` (also in `lib`): First.",
        "### Deleted",
        "- `app`, `lib`: **delta**, **epsilon**",
      ].join("\n\n"),
    );
  });

  it("gives a word with several definitions one entry", () => {
    const report = render({
      created: [
        created("alpha", "First."),
        {
          alsoIn: ["old"],
          listings: [listing("", "app"), listing("Other.", "lib")],
          word: "beta",
        },
      ],
      redefined: [
        { after: "B.", before: "A.", projects: ["app"], word: "nu" },
        { after: "D.", before: "C.", projects: ["lib"], word: "nu" },
      ],
    });

    expect(report).toContain(
      "**Words:** 1 redefined · 2 created (1 undefined)",
    );
    expect(report).toContain(
      [
        "- **nu**:",
        "  - in `app`, before: A.",
        "  - in `app`, after: B.",
        "  - in `lib`, before: C.",
        "  - in `lib`, after: D.",
      ].join("\n"),
    );
    expect(report).toContain(
      [
        "### Created",
        "",
        "- **beta** (also in `old`):",
        "  - in `app`: _undefined_",
        "  - in `lib`: Other.",
        "",
        "- **alpha** in `app`: First.",
      ].join("\n"),
    );
  });

  it("writes a word of markup as itself", () => {
    expect(render({ created: [created("__proto__", "")] })).toContain(
      "**&#95;&#95;proto&#95;&#95;**",
    );
  });

  it("keeps a definition's code and escapes the rest of it", () => {
    const report = render({
      created: [
        created(
          "alpha",
          "A `<b>|x` pipe | [link](u) <script> *bold* &amp; @someone #1",
        ),
        created("beta", "One ` alone <i>"),
        created("gamma", "Two ``ticks`` <i>"),
      ],
    });

    expect(report).toContain("A `<b>|x` pipe &#124; &#91;link&#93;(u) ");
    expect(report).toContain(
      "&#60;script&#62; &#42;bold&#42; &#38;amp; &#64;someone &#35;1",
    );
    expect(report).toContain("One &#96; alone &#60;i&#62;");
    expect(report).toContain("Two &#96;&#96;ticks&#96;&#96; &#60;i&#62;");
  });

  it("names a few of many projects and counts the rest", () => {
    const projects = ["a", "b", "c", "d", "e", "f", "g"];
    const report = render({
      created: [
        { alsoIn: projects, listings: [listing("", "app")], word: "alpha" },
      ],
    });

    expect(report).toContain(
      "- `app` (undefined, also in `a`, `b`, `c`, `d`, `e` and 2 more): **alpha**",
    );
  });

  it("splits many words over lines of a readable length", () => {
    const report = render({
      created: Array.from({ length: 60 }, (_, index) =>
        created(numbered(index), ""),
      ),
    });
    const lines = report?.split("\n").filter((line) => line.startsWith("- "));

    expect(lines?.length).toBeGreaterThan(1);
    expect(Math.max(...(lines ?? []).map((line) => line.length))).toBeLessThan(
      330,
    );
    expect(report).toContain("**word059**");
    expect(report).not.toContain("<details>");
  });

  it("folds a long list", () => {
    const report = render({
      created: Array.from({ length: 11 }, (_, index) =>
        created(numbered(index), "Defined."),
      ),
    });

    expect(report).toContain(
      "### Created\n\n<details><summary>Created (11 words)</summary>\n\n- **word000**",
    );
    expect(report).toContain("- **word010** in `app`: Defined.\n\n</details>");
  });

  it("leaves out whole rows to fit, saying how many words", () => {
    const parts = {
      created: Array.from({ length: 5 }, (_, index) =>
        created(numbered(index), "A definition long enough to count."),
      ),
    };
    const report = render(parts, 250);

    expect(report?.length).toBeLessThanOrEqual(250);
    expect(report).toContain("**word000**");
    expect(report).toMatch(/_\d words left out to fit\._$/u);
    expect(render(parts, 10_000)).toBe(render(parts));
  });

  it("gives less rather than more under a limit too small for anything", () => {
    const parts = { created: [created("alpha", "")] };

    expect(render(parts, 40)).toBe("_1 word left out to fit._");
    expect(render(parts, 5)).toBeUndefined();
  });
});
