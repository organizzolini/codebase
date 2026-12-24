import type { CodometerConfiguration } from "@codometer/interface";

// See the [changes guide](./README.md).
/** One change type for each extent, and one listing only some changes. */
const codometerConfiguration: CodometerConfiguration = {
  changes: {
    // Never listed, under a type or under "Also changed".
    ignore: ["**/*.md", "**/*.test.ts"],
    // A folder holding `project.json` is a project, named after the folder.
    projects: {
      configuration: "codometer.config.ts",
      marker: "**/project.json",
    },
    // In the order the report lists them.
    types: [
      // 📁 `folder`: a folder is one item, and owns all it holds.
      {
        countsIgnored: true,
        emoji: "🧭",
        folders: "skills/*",
        label: "Skill",
        plural: "Skills",
      },
      // 🔣 `declaration`: the default with a `selector`. Only its code counts.
      {
        emoji: "🔷",
        files: "typescript/**/*.ts",
        label: "Interface",
        plural: "Interfaces",
        selector: "TSInterfaceDeclaration",
      },
      // 📄 `file`: the default without a `selector`.
      {
        emoji: "🧮",
        files: "typescript/**/*.utilities.ts",
        label: "Utility",
        plural: "Utilities",
      },
      // 🌿 `stem`: the file, and the files beside it that start with its name.
      {
        emoji: "📊",
        exclude: ["**/*.down.sql"],
        extent: "stem",
        files: "sql/*.sql",
        label: "Report",
        plural: "Reports",
      },
      // 🔇 No edit of a stylesheet gets a row, and the report says so.
      {
        changes: ["created", "deleted"],
        emoji: "🎨",
        files: "css/*.css",
        label: "Stylesheet",
        plural: "Stylesheets",
      },
    ],
  },
  format: "markdown",
};

export default codometerConfiguration;
