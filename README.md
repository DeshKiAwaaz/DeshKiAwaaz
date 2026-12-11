# देश की आवाज़

**सवाल जनता के, सबूत के साथ।** An independent Hindi news site: readers set the agenda, every claim links to its proof, and the work is funded by readers.

Built with [Astro](https://astro.build) as a static site and hosted on Cloudflare Workers (static assets).

## Run it locally

Requires Node.js (LTS).

```bash
npm install
npm run dev       # local preview at http://localhost:4321
npm run build     # builds to dist/ and creates the search index
```

## Where things live

| What | Where |
|---|---|
| Articles (one Markdown file each; the file name is the URL) | `src/content/articles/` |
| जनता का सवाल, वादा मीटर, RTI खाता, भारत के आंकड़े, corrections | `src/data/*.json` |
| Contact, UPI, channels, grievance officer | `src/site.ts` |
| Pages | `src/pages/` |
| Logo, header, footer, cards | `src/components/` |
| Colors and fonts | `src/styles/global.css` |

## Writing an article

Create `src/content/articles/your-url-in-english-letters.md`:

```markdown
---
title: "शीर्षक"
description: "एक-दो लाइन का सार"
category: kisan-gaon        # see CATEGORIES in src/site.ts
published: 2026-12-20
author: "लेखक का नाम"
authorType: staff           # or citizen
sources:
  - title: "स्रोत का नाम"
    url: "https://..."
---

लेख यहां से...
```

Citizen stories use `authorType: citizen` and a `verifiedNote` saying what the editor checked. Sample content has `sample: true` and shows a "नमूना" label; remove it only after the facts are checked.

## Before launch

- Fill in the empty values in `src/site.ts` (email, UPI, channels, grievance officer).
- Replace or remove the sample entries in `src/data/*.json` and the sample articles.
- Set the real domain in `astro.config.mjs` and `public/robots.txt`.

## Deploying

Pushes to `main` deploy to Cloudflare Workers through `.github/workflows/deploy.yml`, once the repository has these secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

## License

Code: MIT (`LICENSE`). Articles and data: CC BY 4.0 (`CONTENT-LICENSE.md`).
