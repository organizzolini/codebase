import fs from "node:fs";
import path from "node:path";

import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { ExecutionService, SupervisorService } from "@codebase/processes";
import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  REQUIRES_PYTHON_PYPROJECT,
  TOOLS_PYPROJECT,
} from "./upgrade-python.constants";
import { UpgradePythonService } from "./upgrade-python.service";

const PYPROJECT = `requires-python = ">=3.15,<3.16"\n`;

const TOOLS = `target-version = "py315"\npythonVersion = "3.15"\n`;

const OK = { status: 0, stderr: "", stdout: "", timedOut: false };

const SECTIONED_PYPROJECT = `[project]
name = "example"
requires-python = ">=3.15,<3.16"
`;

const SECTIONED_TOOLS = `[tool.ruff]
target-version = "py315"

[tool.pyright]
pythonVersion = "3.15"
`;

describe(UpgradePythonService, () => {
  const moduleOptions = { mocks: [ExecutionService, SupervisorService] };
  let service: UpgradePythonService;
  let execution: ExecutionService;
  let supervisor: SupervisorService;
  let directory: string;
  let originalDirectory: string;

  /** Reads a file of the scratch directory. */
  const read = (file: string): string => fs.readFileSync(file, "utf8");

  /** Makes uv install fine and report the given newest Python. */
  const newestIs = (version: string): void => {
    vi.mocked(supervisor.sequence).mockReturnValue(OK);
    vi.mocked(execution.execute).mockReturnValue({
      ...OK,
      stdout: `${version}\n`,
    });
  };

  beforeAll(async () => {
    const { module } = await buildTestingModule(
      UpgradePythonService,
      moduleOptions,
    );

    service = await module.resolve(UpgradePythonService);
    execution = await module.resolve(ExecutionService);
    // The words of a failure are pure, so the mock answers with the real ones.
    vi.mocked(execution.stderrOf).mockImplementation((result) =>
      new ExecutionService().stderrOf(result),
    );
    supervisor = await module.resolve(SupervisorService);
  });

  beforeEach(() => {
    originalDirectory = process.cwd();
    directory = createTemporaryDirectory("python");
    process.chdir(directory);

    for (const file of [REQUIRES_PYTHON_PYPROJECT, TOOLS_PYPROJECT]) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
    }

    fs.writeFileSync(REQUIRES_PYTHON_PYPROJECT, PYPROJECT);
    fs.writeFileSync(TOOLS_PYPROJECT, TOOLS);
    vi.mocked(execution.execute).mockReset();
    vi.mocked(supervisor.sequence).mockReset();
  });

  afterEach(() => {
    process.chdir(originalDirectory);
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      UpgradePythonService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(UpgradePythonService);
  });

  it("reads a requires-python file the repository has", () => {
    expect.hasAssertions();

    const repositoryRoot = path.resolve(
      import.meta.dirname,
      "../../../../../../../..",
    );

    process.chdir(repositoryRoot);

    expect(fs.existsSync(REQUIRES_PYTHON_PYPROJECT)).toBe(true);
    expect(service.currentVersion(read(REQUIRES_PYTHON_PYPROJECT))).toMatch(
      /^3\.\d+$/u,
    );
  });

  it("moves every setting to a newer release and locks again", () => {
    expect.hasAssertions();

    newestIs("3.16");

    expect(service.upgrade()).toBe("Python 3.16");
    expect(read(REQUIRES_PYTHON_PYPROJECT)).toBe(
      `requires-python = ">=3.16,<3.17"\n`,
    );
    expect(read(TOOLS_PYPROJECT)).toBe(
      `target-version = "py316"\npythonVersion = "3.16"\n`,
    );
    expect(supervisor.sequence).toHaveBeenCalledTimes(1);
  });

  it("changes nothing when the newest release is older than the one in use", () => {
    expect.hasAssertions();

    newestIs("3.14");

    expect(service.upgrade()).toBe(
      "Python 3.15 (the newest uv installs is 3.14)",
    );
    expect(read(REQUIRES_PYTHON_PYPROJECT)).toBe(PYPROJECT);
    expect(read(TOOLS_PYPROJECT)).toBe(TOOLS);
  });

  it("proceeds when the newest release is the one in use", () => {
    expect.hasAssertions();

    newestIs("3.15");

    expect(service.upgrade()).toBe("Python 3.15");
    expect(read(REQUIRES_PYTHON_PYPROJECT)).toBe(PYPROJECT);
  });

  it("throws when uv cannot install or report a version", () => {
    expect.hasAssertions();

    vi.mocked(execution.execute).mockReturnValue({
      ...OK,
      status: 1,
      stderr: "no network",
    });

    expect(() => service.upgrade()).toThrow("no network");
  });

  it("throws when the lock or the sync fails", () => {
    expect.hasAssertions();

    vi.mocked(execution.execute).mockReturnValue({
      ...OK,
      stdout: "3.16\n",
    });
    vi.mocked(supervisor.sequence).mockReturnValue({
      ...OK,
      status: 1,
      stderr: "no wheel",
    });

    expect(() => service.upgrade()).toThrow("no wheel");
  });

  it("names why uv never ran when it prints nothing", () => {
    expect.hasAssertions();

    vi.mocked(execution.execute).mockReturnValue({
      ...OK,
      failure: { code: "ENOENT", message: "spawnSync uv ENOENT" },
      status: 1,
    });

    expect(() => service.upgrade()).toThrow("spawnSync uv ENOENT");
  });

  describe("currentVersion", () => {
    it("reads the minimum the pyproject requires", () => {
      expect.hasAssertions();
      expect(service.currentVersion(SECTIONED_PYPROJECT)).toBe("3.15");
    });

    it("refuses a pyproject without one", () => {
      expect.hasAssertions();
      expect(() => service.currentVersion('[project]\nname = "x"\n')).toThrow(
        "requires-python",
      );
    });
  });

  describe("nextVersion", () => {
    it("counts minor versions as numbers, not text", () => {
      expect.hasAssertions();
      expect(service.nextVersion("3.9")).toBe("3.10");
      expect(service.nextVersion("3.14")).toBe("3.15");
    });
  });

  describe("withRequiredVersion", () => {
    it("allows exactly the given minor and nothing else", () => {
      expect.hasAssertions();
      expect(service.withRequiredVersion(SECTIONED_PYPROJECT, "3.16")).toBe(
        SECTIONED_PYPROJECT.replace(">=3.15,<3.16", ">=3.16,<3.17"),
      );
    });
  });

  describe("withToolVersions", () => {
    it("aims ruff and pyright at the given minor", () => {
      expect.hasAssertions();
      expect(service.withToolVersions(SECTIONED_TOOLS, "3.16")).toBe(
        SECTIONED_TOOLS.replace("py315", "py316").replace('"3.15"', '"3.16"'),
      );
    });
  });
});
