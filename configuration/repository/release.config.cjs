/**
 * semantic-release configuration: the codebase's next version and its notes.
 * The `tag-codebase` command of the `deployment` project writes, commits, tags
 * and releases them. Nx release versions the ic-suite packages and each
 * container image, independently. Bump rules are `releaseRules`; commit format
 * is in `.agents/skills/commit-code/SKILL.md`.
 * @see https://semantic-release.gitbook.io/semantic-release/usage/configuration
 */

module.exports = {
  branches: ["main"],
  plugins: [
    // Analyzes commits to determine the version bump type
    [
      "@semantic-release/commit-analyzer",
      {
        preset: "conventionalcommits",
        releaseRules: [
          { breaking: true, release: "major" }, // BREAKING CHANGE or `!` suffix → major
          { revert: true, release: "patch" }, // Reverted commits → patch
          { type: "feat", release: "minor" }, // New features → minor
          { type: "fix", release: "patch" }, // Bug fixes → patch
          { type: "perf", release: "patch" }, // Performance improvements → patch
          { type: "docs", release: false }, // Documentation only → no release
          { type: "style", release: false }, // Formatting/whitespace → no release
          { type: "refactor", release: "patch" }, // Code restructuring → patch
          { type: "test", release: false }, // Test additions/changes → no release
          { type: "build", release: "patch" }, // Build system changes → patch
          { type: "ci", release: "patch" }, // CI/CD changes → patch
          { type: "chore", release: false }, // Housekeeping → no release
          { scope: "no-release", release: false }, // Escape hatch: any type with this scope → no release
        ],
      },
    ],

    // Generates release notes grouped by gitmoji-labeled sections
    [
      "@semantic-release/release-notes-generator",
      {
        preset: "conventionalcommits",
        presetConfig: {
          types: [
            { type: "feat", section: "✨ Features" }, // A new feature or capability that adds value for users
            { type: "fix", section: "🐛 Bug Fixes" }, // A bug fix that addresses a specific issue or problem
            { type: "perf", section: "⚡ Performance Improvements" }, // A code change that improves performance (caching, query optimization, etc.)
            { type: "revert", section: "⏪ Reverts" }, // Reverts a previous commit
            { type: "docs", section: "📝 Documentation" }, // Documentation, AGENTS.md, SKILL.md, README, and planning files
            { type: "style", section: "💄 Styles", effect: "hidden" }, // Formatting, whitespace, or code structure changes with no semantic effect
            { type: "refactor", section: "♻️ Code Refactoring" }, // Code restructuring that neither fixes a bug nor adds a feature
            { type: "test", section: "🧪 Tests", effect: "hidden" }, // Adding or correcting unit, integration, or end-to-end tests
            { type: "build", section: "📦 Build System" }, // Build system, Vite/Docker/Helm config, or external dependency integration
            { type: "ci", section: "👷 CI/CD", effect: "hidden" }, // GitHub Actions workflows, composite actions, and CI/CD scripts
            { type: "chore", section: "🔧 Chores", effect: "hidden" }, // Housekeeping that doesn't modify src or test files (gitignore, editor config, etc.)
          ],
        },
      },
    ],
  ],
  // The address the release notes link to.
  repositoryUrl: "https://github.com/organizzolini/codebase.git",
};
