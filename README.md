# Personal portfolio

An Astro portfolio with a standalone Sanity Studio. The site builds as static HTML and uses clearly marked sample content until Sanity is configured.

## Run locally

Requires Node.js 22.23.4 or newer.

```sh
npm install
npm run dev
```

Open the address printed by Astro. Explore the sample pages before connecting your own content.

## Connect Sanity

1. Create a Sanity project and a public dataset at [sanity.io/manage](https://www.sanity.io/manage). A public dataset allows the static build to read published content without a secret token.
2. Copy `.env.example` to `.env`. Set `SANITY_STUDIO_PROJECT_ID` to your project ID and `SANITY_STUDIO_DATASET` to your dataset name.
3. Run `npm run studio`, open the printed address, and sign in to Sanity. If prompted, allow the Studio's local origin in the project's API CORS settings.
4. Create and **publish** one Site settings document. Add and publish projects and career entries. Mark projects as featured to show them on the homepage; use their order fields to control display order. Add an email and/or links to enable contact options.
5. Restart the Astro dev server. The site now reads published CMS content. An empty project or career collection stays empty; it is not replaced with sample entries.

The site uses the first published Site settings document if more than one exists. Add an optional About photo there, with an image description for accessibility. Project detail pages are generated from published projects with slugs. The project list can be filtered by category when multiple categories are present. Images and links are optional. Add a cover and additional images to each project in Sanity; they appear in that order in its gallery on the project list, homepage, and detail page. Each image needs a description for accessibility. Existing cover images continue to work.

Add a Career overview document for the career page's highlights and profile. Enter each highlight on its own line. If more than one overview is published, the site uses the first one.

## Build and deploy

Run `npm run build`, then `npm run preview` to inspect the static build. Deploy the `dist` directory to a static host. Set the same Sanity environment variables in the host's build settings and configure a Sanity webhook to trigger a new deploy when content is published. Configure the webhook in Sanity and use your hosting provider's deploy hook URL.

The Studio runs separately from the public site. Run `npm run studio:build` to produce a deployable Studio in `dist` (this replaces the site's `dist`, so build and deploy them separately), or host the Studio using Sanity's hosting tools. Only published content is shown; draft previews are not included.

Content is fetched during builds, not on visitor requests. A missing published Site settings document or a failed Sanity request fails the build instead of silently publishing sample content. Keep any future write tokens server-side and out of the repository.

## Accessibility and performance

The site follows the visitor's system color scheme by default. The Theme selector can override it with Light or Dark, or return to System; the choice is stored locally in the browser. Without JavaScript, the system preference still applies.

Project galleries use the MIT-licensed Subframe Ribbon gallery mechanism: WebGL image ribbons for pointer interactions, with instant keyboard and reduced-motion changes. The images remain in the accessible HTML, and WebGL failure or JavaScript being unavailable leaves the native scrollable gallery usable. Same-origin WebP copies are generated during the build for WebGL because Sanity's CDN responses do not expose canvas-readable CORS headers.

Review image descriptions and link labels when publishing content. Before deploying, test keyboard navigation, screen readers, contrast, zoom and reflow, and run an accessibility audit against the built site. Automated checks alone cannot establish WCAG conformance.

Sanity raster images are served in responsive sizes and modern formats when supported. Run Lighthouse on representative pages after changes, then check real-user Core Web Vitals after deployment: at the 75th percentile, LCP should be at most 2.5 seconds, INP at most 200 milliseconds, and CLS at most 0.1. Lighthouse lab results do not establish a field-data pass.

Run the image URL tests with `node --test tests/images.test.js`.

## GitHub Pages deployment

The `main` branch deploys to GitHub Pages through `.github/workflows/deploy-pages.yml`. The current project URL is `https://cdplaya0.github.io/chris-daniels-website/`, and the Astro base path is configured for that URL.

To publish under a custom domain, set the domain in the GitHub Pages settings and update `site` and `base` in `astro.config.mjs`:

- Custom-domain root: set `site: 'https://your-domain.com/'` and `base: '/'`.
- Repository subpath: keep the current `base: '/chris-daniels-website/'` value.

Sanity project and dataset values are public build configuration in the workflow. Add future secrets only if the site starts using private datasets or server-side write operations.
