# Chandu Jewellers, Karimnagar

The website for Chandu Jewellers. It's a plain static site (HTML, CSS and JS) with no build step, so it can be hosted free on Netlify, Cloudflare Pages or GitHub Pages.

## Everyday edits: all in `js/data.js`

| What | Where in `js/data.js` |
|---|---|
| Phone, address, shop timings, Google reviews link | `STORE` |
| Gold/silver rate | Automatic (live market rate). To show the shop's own rate instead, fill in `RATES` or use a Google Sheet (see below) |
| Telugu text | `js/i18n-te.js` (page text), `name_te` / `metal_te` / `desc_te` on each piece, `CATEGORIES_TE` |
| Add / remove jewellery | `JEWELERY_DATA`: copy a block and change it |
| Show a piece first in the collection | add `featured: true` |
| Categories & their order | `CATEGORIES` |

### Gold rate: live by default
With nothing filled in, the site shows a **live market rate**: the international gold and silver price in ₹ (from gold-api.com, with a backup source), converted to per gram, plus Indian import duty (`RATES.importDutyPercent`, currently 6%). It refreshes every 5 minutes and is labelled "indicative, before GST".
If the shop's own counter rate is filled in (below), that rate is shown instead of the live one.

### Showing the shop's own rate from a phone (optional)
1. Create a Google Sheet with two columns: `gold24 | 7650`, `gold22 | 7015`, `gold18 | 5740`, `silver | 95`, `updated | 29 Sep, 10 AM`.
2. File → Share → **Publish to web** → choose **CSV** → copy the link.
3. Paste it into `RATES.sheetCsvUrl` once and redeploy.
After that, just edit the sheet. The website picks up the new rate on the next visit.

### Adding a new piece
1. Put a square photo (about 900×900 px, `.webp` or `.jpg`) in `images/catalog/`.
2. Copy a block in `JEWELERY_DATA`, give it a new `id`, and set `image: 'images/catalog/your-photo.webp'`.

## Features
- Cinematic hero: images load lazily, with smaller files on phones
- Catalogue with search, category chips and sorting. Every piece has a quick-view popup with zoom, share and "Ask price on WhatsApp"
- Wishlist saved on the visitor's phone, sent to the store as one WhatsApp message
- Live gold & silver rates (auto-updating), a price estimator (gold + making + GST) and an old-gold value estimator
- Store-visit booking (bridal, custom, exchange, video call) sent via WhatsApp
- Gold guide (hallmark/HUID, karats, how pricing works, care), FAQ, store map and directions
- Mobile quick-action bar (Call · WhatsApp · Book · Rate · Saved)
- SEO: JewelryStore structured data, Open Graph share image, sitemap, robots.txt
- Full **Telugu** version (తెలుగు button in the header); the choice is remembered, and `?lang=te` opens the site in Telugu
- Installable app (PWA) with offline support, accessible keyboard/focus handling, respects "reduce motion"

## Run locally
`python -m http.server 8000` in this folder, then open http://localhost:8000
(Double-clicking `index.html` also works. Offline mode only runs when the site is on https.)

## Before going live: checklist
- [ ] Full address + shop timings in `STORE`
- [ ] Buy the domain and replace `https://chandujewellers.in` in `index.html`, `robots.txt` and `sitemap.xml`
- [ ] Create/claim the **Google Business Profile** and paste the review link in `STORE.googleReviews`

## Photo credits
Bridal hero photos are from Unsplash (free under the Unsplash License, no attribution required). Product photos are stock placeholders.
