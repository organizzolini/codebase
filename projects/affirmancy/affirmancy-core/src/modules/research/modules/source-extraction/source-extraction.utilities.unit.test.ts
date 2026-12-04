import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";

import { renderNodeAsText } from "./source-extraction.utilities";

function render(markup: string): string {
  return renderNodeAsText(new JSDOM(markup).window.document.body);
}

describe(renderNodeAsText, () => {
  it("separates the cells of a table row and puts each row on its own line", () => {
    const text = render(
      "<table><tr><th>Name</th><th>Meaning</th></tr><tr><td>Aleph</td><td>Ox</td></tr></table>",
    );

    expect(text).toBe("| Name | Meaning |\n| Aleph | Ox |");
  });

  it("keeps a cell's paragraphs apart on one line", () => {
    const text = render(
      "<table><tr><td><p>Ox</p><p>Strength</p></td><td>Home<br>Door</td></tr></table>",
    );

    expect(text).toBe("| Ox Strength | Home Door |");
  });

  it("flattens a table nested in a cell", () => {
    const text = render(
      "<table><tr><td><table><tr><td>One</td><td>Two</td></tr></table></td><td>Three</td></tr></table>",
    );

    expect(text).toBe("| One Two | Three |");
  });

  it("writes headings, paragraphs and list items on lines of their own", () => {
    const text = render(
      "<h2>Classes</h2><p>Three of them.</p><ul><li>Mothers</li><li>Doubles</li></ul>",
    );

    expect(text).toBe("## Classes\nThree of them.\n- Mothers\n- Doubles");
  });

  it("keeps inline elements in the line they sit in", () => {
    expect(render("<p>The <em>first</em> and <a href='/x'>last</a>.</p>")).toBe(
      "The first and last.",
    );
  });

  it("turns a line break into a new line and collapses whitespace", () => {
    expect(render("<p>One\n\n   line<br>Next   line</p>")).toBe(
      "One line\nNext line",
    );
  });

  it("drops scripts, styles and comments", () => {
    expect(
      render(
        "<p>Kept</p><script>var hidden = 1;</script><style>p { color: red }</style><!-- note -->",
      ),
    ).toBe("Kept");
  });

  it("returns an empty string for an empty node", () => {
    expect(render("")).toBe("");
  });
});
