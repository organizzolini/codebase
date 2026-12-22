# Screenshots in a Pull Request

How to capture a visible UI change, where the file lives, and how to attach it so GitHub shows an image instead of a link.

## When a Pull Request Needs Them

Ask what a person using the app would see, not which folder changed:

| Change                                                                                        | Screenshots                       |
| --------------------------------------------------------------------------------------------- | --------------------------------- |
| A `*-web` project looks or behaves differently                                                | Yes                               |
| `presentation` changes a component, style, or theme token                                     | Yes, in one web app that shows it |
| An API, database, or CLI change alters what a page shows (`caelundas-api` draws the skyfield) | Yes, of that page                 |
| A `*-web` change nobody can see: a refactor, a test, types, configuration                     | No                                |

## The File

- **Folder**: `documentation/screenshots/` in the `*-web` project that shows the change, even when the code that changed is in another project.
- **Format**: JPEG (`.jpg`) for a still. GIF (`.gif`) for motion, such as an animation, a drag, or playback. No PNG, WebM, or MP4.
- **Name**: the view in kebab-case, such as `focus-menu.jpg`. Name what it shows, never the pull request or issue.
- **One file per view.** When the view changes again, overwrite its file. The folder then shows how the app looks now, and stays inside the eight-entry folder limit. Older pull requests keep their images, because each links to its own commit.
- **Size**: under 1 MB for a JPEG and 5 MB for a GIF. Crop to the part that changed, lower the quality, or shorten the clip.
- **Contents**: seeded or public data only. This repository is public, so no account details, email addresses, or tokens.

## Capture It

Start the app with its `start` target, then drive it with Playwright, which cloud sessions have installed. Any other browser tool will do if the file meets the rules above. Playwright is not a dependency here, so save the script outside the repository:

```js
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    deviceScaleFactor: 2,
    // For a GIF only: recordVideo: { dir: "/tmp/recording", size: { height: 900, width: 1440 } },
    viewport: { height: 900, width: 1440 },
  });
  const page = await context.newPage();
  await page.goto(process.argv[2]);
  // Bring the page to the state that changed, and wait for what it loads.
  await page.screenshot({ path: process.argv[3], quality: 80, type: "jpeg" });
  await context.close(); // Writes the recording
  await browser.close();
})();
```

Turn a recording into a GIF:

```bash
ffmpeg -i /tmp/recording/<name>.webm \
  -vf "fps=12,scale=960:-1,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  projects/<path>/documentation/screenshots/<view>.gif
```

**Open every capture and look at it** before committing. A loading state, an error page, or an empty calendar is not a screenshot of the change.

## Attach It

Commit and push the files first: the address holds the commit, so it must exist on GitHub. Then add a `## 📸 Screenshots` section **after** 🔗 Related, with a caption and an image for each view:

```markdown
## 📸 Screenshots

**The Focus menu open on Bodies**

![The Focus menu open on Bodies](https://github.com/organizzolini/codebase/blob/<full commit SHA>/projects/caelundas/caelundas-web/documentation/screenshots/focus-menu.jpg?raw=true)
```

Every part of that line matters:

| Part                                | Without it                                                                 |
| ----------------------------------- | -------------------------------------------------------------------------- |
| The leading `!`                     | GitHub shows a link                                                        |
| `https://github.com/…`, in full     | A relative path resolves against the pull request's own address            |
| The full commit SHA, never a branch | The image breaks when the branch is deleted, or changes when the file does |
| `?raw=true`                         | The address is a web page, not an image                                    |
| Alternative text naming the view    | A screen reader has nothing to read                                        |

Never put the image in backticks or a code block, and never list a bare file path in its place, except [in a cloud session](#in-a-claude-code-cloud-session). Keep it out of 🌰 Summary, 📝 Details, and 🧪 Testing, whose shapes reject it, and out of 🔗 Related, where compliance appends issue links at the end.

Get the SHA with `git log -1 --format=%H -- <file>`. After a rebase or a new capture, push and update the address.

### Before and After

When the change is easier to judge against the old look, put both in a table. Both are the same file at two commits: use the merge base with `main` for Before when `main` already holds that view. When it does not, capture the view on `main`, commit that, and overwrite it with the new look in a later commit.

```markdown
| Before                                                                                                    | After                                                                                                   |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| ![The Focus menu before](https://github.com/organizzolini/codebase/blob/<before SHA>/<path>.jpg?raw=true) | ![The Focus menu after](https://github.com/organizzolini/codebase/blob/<after SHA>/<path>.jpg?raw=true) |
```

## Check That It Shows

Saving the description is not proof, so count what GitHub rendered:

```bash
gh api repos/{owner}/{repo}/pulls/<number> -H 'Accept: application/vnd.github.full+json' --jq .body_html |
  grep -oE '<img [^>]*documentation/screenshots/[^>]*>' | grep -oE 'src="[^"]+"' | cut -d'"' -f2 |
  while read -r address; do curl -sL -o /dev/null -w '%{http_code} %{content_type} ' "$address"; echo "$address"; done
```

Expect one line per image, each `200 image/jpeg` or `200 image/gif`. A missing line means that image rendered as a link or as text: compare the stored body with the line you wrote, fix it, and check again.

### In a Claude Code Cloud Session

A cloud session's GitHub access rewrites images in what an agent posts: it removes the `!` and puts the address in backticks, and it breaks a plain link to an image file the same way. The check above then prints nothing however the line was written. That is a safeguard. Do not look for a way around it with HTML, another encoding, or another tool. Instead:

1. Post the section with each caption and its file path in backticks. This is the one case where a path stands in for the image. The Files changed tab shows the images themselves.
2. Give the user the finished `## 📸 Screenshots` section, images included, in a code block in your closing message. Say that the pull request shows only paths until they paste it over the posted section.
