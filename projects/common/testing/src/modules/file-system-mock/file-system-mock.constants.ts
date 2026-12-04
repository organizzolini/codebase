// 🔐 Private Constants

// 🔑 Public Constants

/** The file-system functions a bare mock stubs, from `node:fs` and `node:fs/promises`. */
export const FILE_SYSTEM_FUNCTIONS = [
  "access",
  "appendFile",
  "appendFileSync",
  "copyFile",
  "copyFileSync",
  "cp",
  "cpSync",
  "existsSync",
  "lstat",
  "lstatSync",
  "mkdir",
  "mkdirSync",
  "mkdtemp",
  "mkdtempSync",
  "readdir",
  "readdirSync",
  "readFile",
  "readFileSync",
  "realpath",
  "realpathSync",
  "rename",
  "renameSync",
  "rm",
  "rmSync",
  "stat",
  "statSync",
  "symlink",
  "symlinkSync",
  "unlink",
  "unlinkSync",
  "writeFile",
  "writeFileSync",
] as const;
