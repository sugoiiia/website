# Design notes

How aahilansari.com looks and behaves, and why. Read this before changing `shared.css` or `shared.js`, so new pages match the old ones.

The site is laid out like an Obsidian vault: a file tree on the left, the page in the middle, and a small graph of related pages on the right. The home page is a graph of every page on the site.

## Files

| File | What it does |
| --- | --- |
| `vault.js` | The map of the site: every page, which folder it sits in, its tags and links. The sidebar, breadcrumbs and graphs are all built from it. |
| `shared.js` | Builds the sidebar, top bar, footer, graphs and photo viewer around each page. |
| `shared.css` | All styling. Colours and sizes are variables at the top. |
| `fonts/` | Inter and JetBrains Mono, self-hosted (SIL Open Font License, licences in the folder). |
| `sitemap.xml`, `robots.txt` | For search engines. Add a line to the sitemap when you add a page. |
| `_config.yml` | Tells GitHub Pages not to publish this file as a page. |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | Browser tab and home screen icons. |

## Adding a page

1. Copy a page that sits in the same folder (so the `../` paths are right) and change its `data-note`, title and text.
2. Add an entry to `vault.js` with the same id. Leave `.html` off the `url`.
3. Add the page to `sitemap.xml`.

Links leave off `.html` (`href="projects/arvp"`, not `projects/arvp.html`). GitHub Pages serves `arvp.html` at `/projects/arvp`, so the address bar stays clean and old `.html` links keep working. One catch: opening the files straight from your computer (`file://`) won't follow these links. Run a small local server instead, for example `python3 -m http.server` in the site folder, and open `http://localhost:8000/about.html`.

## Colour

Black and gold. Every text colour passes WCAG AA contrast (4.5:1) on every background it's used on.

| Variable | Hex | Used for | On `--bg` | On `--panel-2` |
| --- | --- | --- | --- | --- |
| `--bg` | `#0e0e0e` | page background | | |
| `--panel` | `#141414` | sidebar, cards, right panel | | |
| `--panel-2` | `#1b1a18` | hover rows | | |
| `--border` | `#262320` | lines between areas | | |
| `--text` | `#d8d4c8` | body text | 13.0:1 | 11.7:1 |
| `--text-hi` | `#efeadd` | headings, names | 16.1:1 | 14.5:1 |
| `--muted` | `#8a8475` | dates, labels, captions, hints | 5.2:1 | 4.7:1 |
| `--faint` | `#4a463e` | decoration only, never text | 2.1:1 | |
| `--gold` | `#c9a84c` | links, accents, titles | 8.5:1 | 7.6:1 |
| `--gold-hi` | `#e6c66a` | hover, key numbers | 11.6:1 | 10.5:1 |

Gold is the only accent. Use it for things you can click or for the one number that matters on a card, not for decoration.

## Type

- **Inter** (400, 600, 700) for everything you read.
- **JetBrains Mono** (400) for metadata: dates, tags, spec lines, labels, counts.
- Body 15px with 1.7 line height. Page titles 32px (26px on phones). Section headings 20px.
- Both fonts are preloaded in every page's `<head>` so text doesn't jump when the font arrives.
- Paragraphs use `text-wrap: pretty` and headings use `text-wrap: balance`, so a single word is rarely left alone on the last line.
- Separators in mono text use thin spaces around the dot (`Oahu&thinsp;·&thinsp;7 photos`), because mono spaces are wide.

## Layout

- **Sidebar** (260px, left): profile, home graph link, file tree, social links. Its top row is the same height as the top bar (`--top`, 56px) so their bottom borders line up. Content sits 16px in from the left edge, clear of the buttons some browsers put on that side. The social links sit 34px above the bottom edge, clear of the link preview some browsers show in the bottom-left corner.
- **Top bar** (56px): sidebar button, breadcrumbs starting from a home icon, and the right panel button.
- **Right panel** (290px, screens 1240px and wider): local graph and linked notes. On narrower screens it sits under the page instead.
- **Both panels can be hidden** with the buttons at either end of the top bar. The choice is remembered. Photography starts with the right panel hidden so the photos get the room.
- Scroll bars inside the panels are hidden until you hover, so only the page's own scroll bar shows.
- **Phones** (860px and narrower): the sidebar becomes a drawer behind the menu button, and buttons in the top bar and file tree are at least 36 to 44px tall for fingers.
- **Footer** on every page except the home graph: social links (icons only on phones) and a copyright line.

In the file tree, the home graph link, the FILES label and every file name start on the same vertical line. Each row has a 20px icon column (an icon, a folder arrow, or blank space) before its text.

## Components

- **Cards** (`.work-card`): photo or text thumbnail, gold title, muted description, gold spec line. The spec line sits on the bottom edge of the card so cards in a row line up. A small arrow in the bottom-right corner shows the card opens.
- **Cards with sub-projects** (`.work-card.has-links`): a `div`, not a link. The title link covers the whole card, and `.card-links` lists the sub-projects as their own links.
- **Report links** (`.report-link`): file icon, small label, title. All the same height (84px minimum) whatever the title length.
- **Tags** sit to the right of the page title and link to that tag in the home graph.
- **Experience** (`ul.roles`): job title in gold, date right-aligned, organisation and one line of description underneath.
- **Filters** on Work: picking a tag fades the matching cards back in and shows "showing 3 of 8", so it's clear the list changed.
- **Photo albums**: title on the left, place and count on the right. Albums with three photos or fewer can sit on one row (`.gallery.photos.row`), with each photo sized by its shape so the heights match.

## The graph

- Labels have a dark outline so they stay readable where they cross lines.
- **Mouse**: hover a note to see its links, click to open, drag to move a note or the view, scroll to zoom.
- **Touch**: tap a note to see its links (an "Open" button appears at the top), tap it again to open, drag to move, pinch to zoom. Touch targets are 20px wider than the dots.
- The help line sits in the top-left corner and changes wording for touch screens.
- The intro card can be folded down to its name row to give the graph more room. The choice is remembered.
- The fit button uses a crosshair icon (centre the view), not the corner-brackets icon, which usually means full screen.

## Writing on the site

- Plain words, short sentences.
- No em dashes. Use a comma, a colon or a new sentence.
- Write date ranges with "to", as in "Sept to Oct 2026", not with a dash.

## Accessibility audit (December 2026)

Checked against WCAG 2.2 AA by reading the code and measuring every colour pair. Not yet tested with a screen reader.

### Fixed in this round

1. **Muted text was too faint.** `--muted` was `#7a7568`, 4.2:1 on the page and 3.8:1 on hover rows, below the 4.5:1 that small text needs. It's now `#8a8475` (5.2:1 and 4.7:1).
2. **Some text used the decoration colour.** The FILES label, panel labels, the graph help line, card thumbnail labels and the paper visualiser labels used `--faint` (about 2:1). They now use `--muted`. `--faint` is for lines only.
3. **Graph labels were hard to read over lines.** Labels now have a dark outline.
4. **Focus ring was 1px.** It's now 2px gold, easier to see when moving through the page with the keyboard.
5. **No way to skip the sidebar.** A "Skip to content" link now appears first when you press Tab.
6. **Small touch targets on phones.** Top bar buttons are 44px, file tree rows 36px, breadcrumb links padded to about 40px.
7. **Filter buttons didn't say which was on.** They now use `aria-pressed`, and the "showing 3 of 8" line is announced to screen readers.
8. **Breadcrumbs** are now a labelled navigation landmark, and the current page is marked in the sidebar.
9. **Hidden panels** use `visibility: hidden`, so keyboard focus doesn't go into a panel you can't see.
10. **Motion**: the new card and panel animations are switched off for people who ask their system for reduced motion.
11. **Home page** had two different meta descriptions. Now one.
12. **The home graph canvas** now has `role="img"` and a label pointing to the sidebar, which lists every page.

### Still open

1. **The graph can't be used with a keyboard.** Every page is in the sidebar file tree, so nothing is lost, but the graph itself is mouse and touch only.
2. **Photo viewer focus.** Opening a photo moves focus to the close button, but Tab can leave the viewer, and closing it doesn't return focus to the photo you opened.
3. **CD36 paper visualiser.** Switched-off steps use `--faint` on purpose so they look off. At about 2:1 they're hard to read. Raising them to `--muted` would still look off next to the gold "on" steps.
4. **Repeated alt text.** Two Hawaii photos are both "North Shore, Oahu". Worth making each one say what's in it.
5. **Videos** have no captions. Fine if they have no speech, worth checking.
6. **Graph tag dots** (`#6f6754`) are 3.4:1, which passes for shapes (3:1) but not for text, so keep them as dots, not labels.
