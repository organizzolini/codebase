// 🔐 Private Constants

// 🔑 Public Constants

/** File name a directory carries when it is itself an importable package. */
export const PYTHON_PACKAGE_INIT_FILE_NAME = "__init__.py";

/** Extension a Python source file carries. */
export const PYTHON_FILE_EXTENSION = ".py";

/** Name a Python source file ends in. */
export const PYTHON_FILE_NAME = /\.py$/u;

/** File declaring a Python project, whatever it holds beside it. */
export const PYTHON_MANIFEST_FILE_NAME = "pyproject.toml";

/** Directory names walked past rather than into when discovering source files. */
export const PYTHON_PROJECT_EXCLUDED_DIRECTORY_NAMES = new Set([
  ".git",
  ".mypy_cache",
  ".pytest_cache",
  ".ruff_cache",
  ".venv",
  "__pycache__",
  "build",
  "dist",
  "node_modules",
  "venv",
]);

/** Nx tag that marks a project as Python, whatever its files. */
export const PYTHON_PROJECT_TAG = "language:python";
