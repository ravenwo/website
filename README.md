# Raven website

The public Raven website: a landing page, the bundled plugin list, and a themes
area. It is plain HTML, CSS, and JavaScript with no build step, and it uses the
same colors and logo as the [docs](https://docs.getraven.net).

| Page | File | What it shows |
| :--- | :--- | :--- |
| Home | `index.html` | What Raven does, plugins, themes, and install steps |
| Plugins | `plugins.html` | Every bundled plugin in a table, with search and filters |
| Themes | `themes.html` | Downloadable `.theme.css` themes and install steps |

## Files

```text
index.html, plugins.html, themes.html   Pages (clean URLs: /, /plugins, /themes)
assets/styles.css                       Site design (dark #07050E and light)
assets/site.js                          Theme toggle, search, filters, copy URL
assets/plugins.js                       Bundled plugin data (from docs plugin-list)
assets/themes.js                        Themes shown on the Themes page
assets/logo-*.svg, raven.png, favicon.svg
themes/*.theme.css                      Theme files users download or import by URL
vercel.json                             Vercel config (clean URLs)
```

The version on the page comes from the latest GitHub release of
`ravenwo/raven` (`assets/site.js`). The plugin counts come from
`assets/plugins.js`. The text in the HTML is only the fallback.

## Deploy on Vercel

1. Push this repository to GitHub (`ravenwo/website`).
2. In the [Vercel dashboard](https://vercel.com/new), choose **Add New → Project**
   and import the `ravenwo/website` repository.
3. Keep the framework preset on **Other**. There is no build command and no
   output directory to set; Vercel serves the repository root.
4. Click **Deploy**. Every later push to `main` deploys by itself.

Check `/plugins` and `/themes` on the deployed site after the first deploy.
Both are clean URLs that Vercel maps from `plugins.html` and `themes.html`
through `vercel.json`.

## Preview locally

Clean URLs (`/plugins`, `/themes`) are mapped by Vercel through `vercel.json`.
With a plain static file server, open `/index.html`, `/plugins.html`, and
`/themes.html` directly.

## Add a theme

1. Put `<name>.theme.css` in `themes/`. It must be one file (no `@import`).
2. Add an entry to `assets/themes.js` with the name, description, mode,
   version, file name, and preview colors.

Users install a theme with **+ File** (the downloaded file) or **+ URL**
(`https://raw.githubusercontent.com/ravenwo/website/main/themes/<name>.theme.css`)
in **User Settings → Raven Settings → Themes**.
