import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EntriesService } from "./entries.service";

/** What reading a link and opening a path give. */
const links = vi.hoisted(() => ({
  open: vi.fn<() => number>(() => 3),
  read: vi.fn<() => string>(),
}));

// A system with no flag against following a link, as Windows is.
vi.mock("node:fs", () => ({
  closeSync: vi.fn<() => void>(),
  constants: { O_NONBLOCK: 2048, O_RDONLY: 0 },
  fstatSync: vi.fn<() => object>(() => ({ isFile: () => true })),
  openSync: links.open,
  readFileSync: vi.fn<() => string>(() => "bytes"),
  readlinkSync: links.read,
}));

describe(EntriesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EntriesService);

    expect(instance).toBeInstanceOf(EntriesService);
  });

  it("gives a link's target unopened where no flag refuses one", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EntriesService);
    links.read.mockReturnValueOnce("a.txt");

    expect(instance.readEntry("/side", "link")).toBe("link to a.txt");
    expect(links.open).not.toHaveBeenCalled();
  });

  it("opens what is no link where no flag refuses one", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EntriesService);
    links.read.mockImplementationOnce(() => {
      throw new Error("not a link");
    });

    expect(instance.readEntry("/side", "a.txt")).toBe("bytes");
  });
});
