# Micah's Games: design notes

**Job:** I open this to see all the games and tap one to play.

**Screen:** one. The newest game is featured. The others follow, newest first. The whole feature or card is one link, and it opens the game in the same tab.

## Look: a gallery wall

The covers are the show, and the page is a quiet wall behind them.

- **Pictures:** nothing sits on a cover: no text, no gradient, no badge. So any cover works, wherever its hero stands.
- **Type:** Schibsted Grotesk, a sturdy newspaper sans. Four sizes (14, 17, 24 and the featured title at 34 to 68 px) and two weights (400 and 700).
- **Color:** cool gray `#e9edee` in light, deep slate `#182124` in dark. The one accent is red-orange `#cc3a18`, the color the heroes in the covers wear. Only the Play button and the mark use it.
- **Shape:** one radius, 6 px. No borders and no shadows.
- **Alignment:** the featured game's description starts on the center line of the page, where the right half of the grid starts.
- **Motion:** a pressed game shrinks a little and its picture darkens at once. With reduced motion it only darkens. Nothing else moves.
- **Mark:** an M whose middle stroke is a play triangle.

Two rougher directions lost. A dark storefront put the title on the art, so it needed a gradient over every picture. A split screen with a huge fixed site name cropped the art and gave a third of the screen to a label.

## Grid

Every row is full, for any number of games, with CSS only.

- **Phone:** one column.
- **600 px and wider:** two columns. With an odd count, the first card lies on its side across the row.
- **1000 px and wider:** three columns. When the count does not divide by three, the newest cards take a row of two (or two rows of two). A single card lies on its side.
- **Phone in landscape:** the featured cover and its words sit side by side.

## Covers

- 16:9, 1600×900 WebP, a clean scene from the game with the hero large and clearly visible.
- No title logo, no HUD, no buttons. The page prints the title.
- On wide screens the featured cover loses about 13% at the top and 7% at the bottom. Keep the hero clear of both.
- Name: `<game>-<first 8 hex of the file's sha256>.webp`, so a new cover gets a new URL.
- A game with no cover shows its own icon on a soft enlargement of that icon.

## Decisions (2026-12-23)

- The list is a file in this repo. The page makes no network calls of its own to find games.
- Sorted by when a game was made, so an update to an old game does not reorder the list. The date line shows the update.
- The page scrolls as a document, so Back from a game returns to the same place.

**Out of scope:** search, filters, play counts, accounts.
