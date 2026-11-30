<div align="center">
  <img src="cover.svg" alt="TaleAtlas illustrated storybook cover" width="220">

  # TaleAtlas

  **A world of folktales, gathered one story at a time.**

  Explore traditional stories from around the world in a quiet, illustrated storybook experience.

  [**Open TaleAtlas**](https://melvinvarghese.github.io/TaleAtlas/)
</div>

---

## About

TaleAtlas is a free, browser-based collection of folktales and traditional stories. It presents fresh, child-friendly retellings in a digital book format, designed for curious readers on phones and computers.

The collection currently contains **301 stories across five regions**: Africa, South Asia, East Asia, Europe and Ancient Greece. Most stories come with their own illustration.

## Explore

- **Read like a book** — browse a paginated contents page and turn through two-page story spreads.
- **Story of the Day** — a featured illustrated tale on the home page.
- **Discover stories** — explore story cards and browse by region.
- **Find a tale** — search by title, place, character or theme.
- **Read anywhere** — responsive layout for desktop and mobile, with keyboard navigation and reduced-motion support.
- **No account required** — the collection runs directly in your browser.

## Open the library

Visit **[melvinvarghese.github.io/TaleAtlas](https://melvinvarghese.github.io/TaleAtlas/)** to start reading. No installation or sign-up is needed.

## How it works

TaleAtlas is a lightweight static website built with:

- HTML for the page structure
- CSS for the book-inspired design and page-turn effects
- JavaScript for the story collection, search, filters, and reader controls

There is no application server or database. The story collection is included in the repository and loaded in the browser.

## Project files

| File or folder | Purpose |
| --- | --- |
| `index.html` | Main page and reader interface |
| `styles.css` | Layout, typography, and visual design |
| `script.js` | Search, filters, story cards, illustration alt text, and page navigation |
| `stories.js` | Folktale content and story details |
| `reading-time.js` | Computes reading times for stories without a hand-set time |
| `source-notes.js` | Tidies the source line shown for each story |
| `cover.svg`, `hero-illustration.svg`, `favicon.svg` | Cover, hero and icon artwork |
| `assets/` | Story illustrations (WebP), named after each story `id` |
| `tests/` | Automated checks for story content, markup, reading times, source notes, illustrations and browser behaviour |

## Contributing stories

To add or revise a story, edit the `window.TALEATLAS_STORIES` array in `stories.js`. Follow the structure of an existing entry (`id`, `title`, `region`, `country`, `theme`, `readingTime`, `summary`, `moral`, `leftPage`, `rightPage`) and give each story a unique `id`.

To add an illustration, save it as `assets/<story id>.webp` and add a matching entry with alt text to the `artwork` list in `script.js`.

Please take care when working with traditional stories:

- Folktales often have multiple versions and may be shared across communities.
- Keep retellings in your own words; do not copy modern translations or illustrations without permission.
- Record reliable sources and cultural context when available.
- Avoid presenting one version as the definitive version of a story.

## Run locally

You can open `index.html` in a modern browser. For a more reliable local preview, serve the project folder with a simple local web server, then open the address it provides.

## Project status

TaleAtlas is an evolving personal project. The collection and its cultural notes can be expanded and improved over time.

---

<div align="center">
  <sub>Made for curious minds and kind hearts.</sub>
</div>
