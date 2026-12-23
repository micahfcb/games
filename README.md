# Micah's Games

All of Micah's games in one place, newest first.

Live at https://micahfcb.github.io/games/. It is made for a phone first. On an iPhone, open it in Safari and tap **Share → Add to Home Screen** to open it full screen like an app.

It is a static site: plain HTML, CSS, and JavaScript modules with no build step and no packages.

## How the list updates

Publishing a game with the ghp-app skill updates this list. The skill rewrites `js/data/games.js` and publishes this page again. The page only reads that file: it does not ask GitHub or any other service for games.

Each game has these fields, and the array is sorted newest first:

| Field | What it holds |
| --- | --- |
| `name` | The repo name. |
| `title`, `description` | The words on the page. Titles up to 30 characters and descriptions up to 160 fit well. |
| `url` | The live game, ending with a slash. |
| `cover` | A file in `covers/`, or `null` to show the game's icon. `DESIGN.md` says what makes a good cover. |
| `made`, `updated` | Plain dates, `YYYY-MM-DD`. |

`npm test` checks the fields, the order, and that `covers/` holds exactly the covers in use.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page layout. The block between the `assets` markers is written by `npm run stamp`. |
| `styles.css` | All styles. Colors, type, and spacing come from the tokens at the top. |
| `js/data/games.js` | The list of games. The ghp-app skill writes it. |
| `js/main.js` | Draws the games. |
| `js/games.js` | Decides how dates read. |
| `js/shell.js` | The build label. |
| `covers/` | One picture per game. |
| `fonts/` | Schibsted Grotesk, with its license. |
| `manifest.webmanifest` | Name, colors, and icons for Add to Home Screen. |
| `icons/` | `icon.svg` and the PNG icons made from it. |
| `scripts/stamp.js` | Stamps every file URL in `index.html` so phones never mix old and new files. |
| `scripts/icons.sh` | Makes the PNG icons from `icons/icon.svg` with macOS `sips`. |
| `tests/` | Node tests for the dates, the game list, and the stamps. |

## Run locally

```sh
npm run serve    # then open http://127.0.0.1:5190 (PORT=8123 npm run serve for another port)
npm test         # unit tests and the stamp checks
```

ES modules do not load from `file://`, so always open the app through the server.

## Publish changes

The repo publishes to GitHub Pages from the `main` branch, root folder. To change the app, ask the agent:

```text
/ghp-app <the change> in games
```

After editing it yourself, publish with the ghp-app script:

```sh
bash ~/.agents/skills/ghp-app/scripts/publish.sh . --message "What changed, in plain words"
```

Use the script rather than `git push`. It stamps the file URLs, runs the tests, commits with your GitHub noreply email, and waits until the live site shows the new build.

GitHub takes about a minute to publish. The app shows its build id at the bottom (for example "Build 3f9a2c1b"). When the phone shows the new id, it runs the new build. To skip the phone's 10-minute cache, open the live link with `?v=<build id>` on the end.
