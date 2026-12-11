# Fiscerra website

A plain static site (HTML + CSS + a little JavaScript). No build step. Open `index.html` in a browser to preview it.

## Pages
- `index.html`: Home
- `services.html`: Services
- `pricing.html`: Pricing (tiers, cleanup, quarterly option, terms)
- `about.html`: About Almat
- `blog.html`: Blog index, with posts in `blog/`
- `contact.html`: Quote request form and contact details

Styles are in `css/styles.css`. Brand colors and fonts are at the top of that file under `:root`.

## What to fill in before launch
Anything you still need to fill in shows on the page with a **tan highlight and [brackets]**. Search the HTML files for `class="ph"` to find each one. Once you've filled one in, remove the `<span class="ph">` wrapper.

**On every page (footer)**
- Email (admin@fiscerra.com) and phone ((206) 606-3011) and city (Bothell) are already filled in.
- `[LLC]`: your legal entity type once you've registered it

**Home**
- `[QuickBooks Online / Xero]`: the software you support
- Client reviews: the reviews slider is hidden until you have real reviews. Send them to Claude, or add them to REVIEWS in the page generator, and the section appears automatically.

**Services**
- Software name (two places)

**Pricing**
- Done. It matches the sample site's pricing: Simple around $350/month, Moderate $400 to $500, and Complex $500 to $800, with revenue guides. Cleanup is quoted after a review, quarterly is 75% of the monthly rate, and there are no contracts, cancel anytime, and a first-month satisfaction guarantee.

**About**
- Credentials: "Certified QuickBooks Online ProAdvisor" is listed. Add any others (a certificate or degree, years of experience).

**Contact**
- Booking link is set: every "Book a free call" button opens your booking page.
- **Contact form:** it sends to `api/quote.js`, a small Vercel function that creates or updates the contact in the Fiscerra GoHighLevel sub-account, adds a note with the answers, and tags it `website quote`. It needs `GHL_TOKEN` (a Private Integration token with View/Edit Contacts) and `GHL_LOCATION_ID` set in Vercel under Settings > Environment Variables. In GHL, a workflow with the trigger "Contact Tag added: website quote" sends the notifications and auto-reply.

## Blog
There are three starter posts in `blog/`. Read them over and change anything you'd say differently. They're general, but the Washington tax post should still be checked against the Department of Revenue before you publish.

To add a post by hand:
1. Copy one of the files in `blog/` and give it a new name, such as `blog/my-new-post.html`.
2. Change the `<title>`, the description, the category, the date, the headline and the article text.
3. Add a card for it at the top of `blog.html`, plus on the home page's "From the blog" strip if you want it there. To do that, copy an existing `<article class="card post-card">` block.

If you'd rather not edit HTML by hand, ask Claude to add the post.

## Notes
- ProAdvisor badge: Intuit's official badge (from `Quickbooks.webp`) is in the footer as `images/quickbooks-proadvisor.png`, with a transparent background.
- Your photo is in `images/almat-portrait.jpg` (cropped) and `images/almat-full.jpg` (full length), resized for the web with camera and location data removed.
- The footer says Fiscerra is not a CPA firm. Washington restricts who can use "CPA" and similar titles, so keep the wording to "bookkeeping" until you're licensed.
- Hosting: the folder can go to Vercel, Netlify, or Cloudflare Pages as it is (drag and drop, or connect a GitHub repo). Point fiscerra.com at it once you've bought the domain.

## Analytics

`js/analytics.js` loads Google Analytics 4, the Meta Pixel and (optionally) Microsoft Clarity. Paste each ID at the top of that file to turn it on; empty means off. Tracking only runs on fiscerra.com and skips Meta/Clarity when the browser sends Global Privacy Control. Conversion events: `generate_lead` / Lead (quote form sent), `book_appointment` / Schedule (call booked in the GoHighLevel calendar), `booking_open`, `phone_click` / Contact, `email_click` / Contact. The privacy policy is at `/privacy` (built by build.py).
