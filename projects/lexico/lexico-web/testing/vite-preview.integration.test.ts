import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { preview } from "vite";
import { describe, expect, it, onTestFinished } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";

/** A build whose server, unlike the static site, would draw a page itself. */
function writeBuild(): string {
  const build = createTemporaryDirectory("lexico-web-preview");
  const files = {
    "client/favicon.ico": "icon",
    "client/index.html": "shell",
    "server/server.js": `export default { fetch: () => new Response("server drew it") };`,
  };

  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(build, name)), { recursive: true });
    writeFileSync(path.join(build, name), content);
  }

  return build;
}

describe("vite preview", () => {
  it("answers as the static site does: a file as itself, else the shell", async () => {
    expect.hasAssertions();

    const server = await preview({
      build: { outDir: writeBuild() },
      configFile: path.join(
        import.meta.dirname,
        "../configuration/vite.config.mts",
      ),
      preview: { port: 7800 },
    });
    onTestFinished(async () => server.close());
    const [origin = ""] = server.resolvedUrls?.local ?? [];

    const answers = await Promise.all(
      ["dictionary?q=a", "texts/aeneid", "no/such/page", "favicon.ico"].map(
        async (page) => {
          const answer = await fetch(new URL(page, origin), {
            headers: { accept: "text/html" },
          });

          return [answer.status, await answer.text()];
        },
      ),
    );

    expect(answers).toStrictEqual([
      [200, "shell"],
      [200, "shell"],
      [200, "shell"],
      [200, "icon"],
    ]);
    // Loading the Vite config alone has taken seven seconds on a busy machine.
  }, 30_000);
});
