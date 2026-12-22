# Screenshots in a Pull Request

When a change needs a screenshot, how to capture one, and how it reaches the description. **You commit the file; Continuous Integration writes the markdown.** Never write or edit it yourself.

## When to Include Them

Include one whenever a person could see the change:

- a `*-web` project looks or behaves differently
- `presentation`, an API, a database, or a CLI changes what a page shows; capture it in one web project that shows it
- a web refactor is meant to change nothing on screen; a capture of the view it touches shows that it still works

Continuous Integration does not fail without one. It is still expected, because a reviewer cannot see a page in a diff.

## Try It First

A screenshot is the record of a manual test, not a substitute for one. Tests check what you thought of; using the page finds what you did not.

1. Start the app with its `start` target, on seeded data.
2. Do what the change is for, as a person would: click it, type in it, follow the link it writes.
3. Try the edges it touches: empty, loading and failed data, a phone's width, dark and light, and the keyboard.
4. Watch the browser's console for errors, and fix what you find before capturing.
5. Capture the result, and write the steps you took under 🧪 Testing so a reviewer can repeat them.

When the app cannot run where you are, say so in your closing message, and never commit a capture of anything else in its place.

## The File

- **Folder**: `documentation/screenshots/` in the `*-web` project that shows the change, laid out as below.
- **Format**: JPEG (`.jpg`) for a still. GIF (`.gif`) for motion, such as an animation, a drag, or playback.
- **Name**: `<timestamp>_<view>`, then `_before` or `_after` for a pair.
  - The **timestamp** is when it was captured, in UTC, as ISO 8601 without the colons Windows forbids: `20261222T174229Z`. `date -u +%Y%m%dT%H%M%SZ` prints it. It only sorts the folder.
  - The **view** is a kebab-case slug that **becomes the title**, in sentence case: `focus-menu` shows as "Focus menu". Name what it shows, never the pull request or issue.
- **Size**: under 1 MB for a JPEG and 5 MB for a GIF. Crop to the part that changed, lower the quality, or shorten the clip.
- **Contents**: seeded or public data only. This repository is public, so no account details, email addresses, or tokens.

### The Folder

```text
documentation/screenshots/
  20261222T164425Z_focus-menu.jpg             # A view on its own
  20261222T170102Z_display-menu_before.jpg    # A pair, with an underscore before the side
  20261222T174229Z_display-menu_after.jpg
  layouts/                                    # A folder may group views, one level deep
    20261222T174501Z_month_after.jpg          # An after needs no before
```

Comply checks the whole folder of every project, not only the files you changed. It fails on any other file, name, or depth, and on a `_before` with no `_after` of the same view in its folder.

### Before and After

A `_before` and an `_after` that a pull request adds in one folder with the same view are a pair, whatever their timestamps. Continuous Integration puts them side by side in a table:

| You commit                                  | The description shows    |
| ------------------------------------------- | ------------------------ |
| A `_before` and an `_after` of one view     | A table of the two       |
| An `_after` alone, or a view with no suffix | One image, with no table |

Commit both halves in the same pull request, one of each for a view. When the old look matters and the folder already shows it, copy that file as the `_before`. Never overwrite a capture: add a new one with its own timestamp, and keep or delete the earlier ones.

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
  projects/<path>/documentation/screenshots/<timestamp>_<view>.gif
```

**Open every capture and look at it** before committing. A loading state, an error page, or an empty calendar is not a screenshot of the change.

## How It Is Posted

Push the file. The 🧑‍⚖️ Comply job runs `integration:pull-request-screenshots:write`, then `:check`. The block goes at the top of 🧪 Testing, above the steps:

```markdown
## 🧪 Testing

<!-- screenshots:start -->

**Focus menu**

![Focus menu](https://github.com/organizzolini/codebase/blob/<head commit>/projects/caelundas/caelundas-web/documentation/screenshots/20261222T164425Z_focus-menu.jpg?raw=true)

**Display menu**

| Before                                                                                         | After                                                                                        |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| ![Display menu before](https://github.com/…/20261222T170102Z_display-menu_before.jpg?raw=true) | ![Display menu after](https://github.com/…/20261222T174229Z_display-menu_after.jpg?raw=true) |

<!-- screenshots:end -->

1. Open the calendar …
```

The leading `!` is what makes GitHub show an image instead of a link, `?raw=true` is what makes the address an image instead of a web page, and the commit is what keeps it working after the branch is deleted.

Every push and every edit to the description rewrites the block, so a stale or damaged one repairs itself. A Claude Code cloud session damages it: its GitHub access strips the `!` from what an agent posts. That is a safeguard, so leave it alone and let Continuous Integration write the images.

## Check That It Shows

Once Comply has finished, count what GitHub rendered:

```bash
gh api repos/{owner}/{repo}/pulls/<number> -H 'Accept: application/vnd.github.full+json' --jq .body_html |
  grep -oE '<img [^>]*documentation/screenshots/[^>]*>' | grep -oE 'src="[^"]+"' | cut -d'"' -f2 |
  while read -r address; do curl -sL -o /dev/null -w '%{http_code} %{content_type} ' "$address"; echo "$address"; done
```

Expect one line per image, each `200 image/jpeg` or `200 image/gif`. When one is missing, read the job's 📸 steps.

A fork's token cannot edit the description, so a maintainer posts its screenshots from their own machine:

```bash
PULL_REQUEST=<number> pnpm exec nx run integration:pull-request-screenshots:write
```
