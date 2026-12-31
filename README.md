# Gospel Journey

**[Start the journey →](https://gospel.prayersealed.org/)**

An interactive path through Scripture to understand the good news of Jesus Christ.

> *"If you declare with your mouth, 'Jesus is Lord,' and believe in your heart that God raised him from the dead, you will be saved."*  
> — Romans 10:9 (NIV)

## Part of a larger path

Gospel Journey is **Step 1 — Believe** in the Scripture & ministry path of [Prayer Sealed Ministries, Inc.](https://prayersealed.org/), built by [Paul Clark](https://github.com/systemslibrarian). It is where the path begins: coming to know Jesus Christ as Lord and Savior.

| # | Stage | Project |
|---|---|---|
| **1** | **Believe** | **Gospel Journey** ← you are here |
| 2 | Understand | [Scripture Journey](https://scripture.prayersealed.org/) · [repo](https://github.com/systemslibrarian/scripture-journey) |
| 3 | Remember | [Hide in Heart](https://heart.prayersealed.org/) · [repo](https://github.com/systemslibrarian/HideInHeart) |
| 4 | Discern | [His Will Guide](https://guide.prayersealed.org/) · [repo](https://github.com/systemslibrarian/hiswillguide) |
| 5 | Intercede | [Prayer Sealed](https://app.prayersealed.org/) |
| 6 | Pass It On | My Life With Christ *(in development)* |

## Mission

Gospel Journey is designed to help visitors understand the Gospel clearly, personally, and biblically - from creation and sin to the cross, resurrection, and the invitation to receive salvation by grace through faith.

## Stack

- Vite
- TypeScript
- HTML/CSS
- Vanilla TypeScript

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## How It Fits Together

- Every `.html` file in the project root is a page. It holds only the title, the description, and a `data-page` id.
- `src/render.ts` turns that id into the full page **at build time**, through the plugin in `vite.config.ts`. Pages are complete without JavaScript, so search engines and link previews can read them.
- `src/main.ts` adds browser behavior only: the menu, journey steps, reading progress, copying, and sharing.
- `src/data/` holds the content. `src/data/kjv/passages.json` holds the full KJV text of John, Luke 15, and Luke 23.
- `src/service-worker.js` saves every page on the visitor's device for offline reading. The build fills in the file list and writes it to `dist/sw.js`.
- Fonts are served from `public/fonts/`, so pages look right offline and nothing is requested from Google.
- The build fails if a page refers to a verse, story, or question that does not exist.

### Adding a Question or Story

1. Add it to `src/data/topics.ts` or `src/data/stories.ts`.
2. Copy an existing page such as `can-god-forgive-me.html`, then change its title, description, and `data-page` (`topic:<id>` or `story:<id>`). Name the file `<id>.html` for a question or `story-<id>.html` for a story.
3. Run `npm run og` to draw its link-preview image (needs Google Chrome).

## Offline Reading and Installing

- The first visit saves every page, including all 21 days of John. A new page is included automatically; there is no list to update.
- Online, pages always come from the internet. Saved copies are used only when there is no connection or the server has an error.
- Each deploy that changes any saved file makes one complete new set, then deletes the old one.
- `offline.html` is shown when a page is not saved. It is kept out of the sitemap and search results.
- The service worker runs only in a build, not in `npm run dev`. To try it: `npm run build`, then `npm run preview`.
- `public/manifest.webmanifest` holds the app name, colors, and icons. Run `npm run icons` to redraw the icons from `scripts/icons.mjs` (needs Google Chrome).
- Do not delete or rename `sw.js` on the live site. Returning visitors' browsers look for it at that address.

## Crisis Note

`renderCrisisHelp()` in `src/render.ts` is the only copy. It appears near the top of Talk With Us, Honest Questions, the offline page, and each question with `showCrisisHelp: true` in `src/data/topics.ts`.

## Pages

- Home: `index.html`
- Journey: `journey.html`
- Who Is Jesus?: `who-is-jesus.html`
- Why Do I Need Saving?: `why-saving.html`
- Meet Jesus: `stories.html`, and one `story-*.html` page for each story
- Honest Questions: `questions.html`, and one page for each question
- The Scarlet Thread: `scarlet-thread.html`
- Read John in 21 Days: `john.html`
- Scripture Library: `scripture-library.html`
- Turn Scripture Into Prayer: `prayer-response.html`
- Ready to Respond?: `respond.html`
- New Believer Next Steps: `next-steps.html`
- Talk With Us: `talk.html`
- About: `about.html`
- Add to Your Phone: `add-to-phone.html`
- Offline: `offline.html`

## GitHub Pages

- Live site: https://gospel.prayersealed.org/
- Vite is configured with `base: './'` in `vite.config.ts` for project-page compatibility.
- Automated deploy workflow is included at `.github/workflows/deploy-pages.yml`.
- In GitHub repository settings, set **Pages** source to **GitHub Actions**.

## Privacy

- No tracking or analytics by default
- No accounts
- No backend
- Reflections and progress use localStorage only, and only when the visitor chooses to save them
- Pages are saved on the visitor's own device for offline reading; nothing about them is sent anywhere
- No requests to other companies' servers when a page loads
- Contact links open the visitor's own email app; the site sends nothing itself
