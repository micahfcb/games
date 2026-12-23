# Micah's Games

All of Micah's games in one place, newest first.

Live at https://micahfcb.github.io/games/. It is made for a phone first. On an iPhone, open it in Safari and tap **Share → Add to Home Screen** to open it full screen like an app.

It is a static site: plain HTML, CSS, and JavaScript modules with no build step and no packages. The last list is saved on this device, so the page shows it at once.

## How the list updates

Nobody edits the list. Each time the page opens, `js/github.js` asks GitHub for the account's public repos and shows every one that has a live site, newest first. The title, description, and color come from the game's own page.

- **Picture:** the page's `og:image`, then `covers/` (listed in `js/extras.js`), then the image the page preloads, then its icon. For the best result, give a new game an `og:image` that is 16:9 and at least 600 px wide.
- **Hide a repo that is not a game:** add the topic `not-a-game` to it on GitHub.
- **Timing:** the page asks GitHub at most once a minute. GitHub allows 60 of these requests an hour for one network.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page layout. The block between the `assets` markers is written by `npm run stamp`. |
| `styles.css` | All styles. Colors, type, and spacing come from the tokens at the top. |
| `js/main.js` | Draws the cards and checks for new games. |
| `js/github.js` | Reads the repos from GitHub and each game's own page. |
| `js/games.js` | Decides what counts as a game, which picture to use, and how dates read. |
| `js/extras.js` | The account name, hidden repos, and covers for games without one. |
| `covers/` | Screenshots used as covers. |
| `fonts/` | Lilita One, with its license. |
| `js/store.js` | Saves and loads state under one `localStorage` key. |
| `js/shell.js` | Build label and other app plumbing. |
| `manifest.webmanifest` | Name, colors, and icons for Add to Home Screen. |
| `icons/` | `icon.svg` and the PNG icons made from it. |
| `scripts/stamp.js` | Stamps every file URL in `index.html` so phones never mix old and new files. |
| `scripts/icons.sh` | Makes the PNG icons from `icons/icon.svg` with macOS `sips`. |
| `tests/` | Node tests. `stamp.test.js` fails when a file loads without a current stamp. |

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

## Saved data

The last list of games and the time of the last check live under one `localStorage` key, `games:v1`. All apps on the same `github.io` account share one storage area, so the key starts with the repo name. If storage is blocked, the app still works for the session. Safari can delete storage for sites you have not visited in 7 days, unless the app is on the Home Screen.
