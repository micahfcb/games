# Micah's Games: design notes

**Job:** I open this to see all the games and tap one to play.

## Concept: a game select screen

It works like a console's home menu, not like a web page of posts. The owner rejected two earlier versions: a flat yellow one ("kiddy") and a column of picture, headline, text, and button ("blog post type of view").

- **The show:** the selected game, large, with a carousel of its pictures, its title, one line, and Play.
- **The menu:** one row per game, newest first, with a small picture, the title, and the day it was made. A tap on a row selects it. A tap on the selected row, on the big picture, or on Play opens the game.
- **The room:** the selected game's first gameplay picture, blurred, fills the background. It is the only color in the interface, so any game fits.
- **Nothing moves:** the show has a fixed place, and all descriptions share one cell as tall as the longest. A selection only cross-fades.
- **Back from a game** shows that game again (the name is in the URL hash).

## Layout

- **Portrait:** the show on top, the menu below. Three games fit on one 390x844 screen. Only the menu scrolls. On a phone shorter than 740 px, everything scrolls together.
- **Landscape and wide:** the menu on the left, the show on the right, sized to fit the height. A phone on its side drops the description.

## Carousel

- The cover comes first, followed by gameplay. Original drawings and handwritten game ideas come last. Show the entire page at its natural proportions. Close-ups come before the whole page, and the whole page is always the last picture. Fingers can zoom into every picture.
- Swipe, dots, and arrows with a mouse. It moves by itself every 4 seconds until someone touches it. With reduced motion it waits.

## Look

- **Type:** Schibsted Grotesk. Sizes 14, 17, and one title size per layout. Weights 400, 700, 800.
- **Color:** white on the dark room, and a white Play button. One dark theme, because the pictures light the screen.
- **Mark:** an M whose middle stroke is a play triangle. The app icon has it on red-orange `#cc3a18`.

## Pictures

Drawings use `<game>-drawing-<16 hex>.webp`. Covers and gameplay shots are 16:9, 1600x900 WebP, named `<game>-<8 hex>.webp`, so a new picture gets a new URL. The rules for covers and gameplay shots are in the ghp-app skill, `references/games.md`. A game with no pictures shows its icon.

## Decisions (2026-12-23)

- The list is a file in this repo. The page makes no calls to find games.
- Only the day a game was first made is shown, and it sets the order.
- No build number on the page. `<meta name="build">` stays, because publishing needs it.
- Pictures, not video clips.

**Out of scope:** search, filters, play counts, accounts.
