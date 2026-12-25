# SRK Bolt scheduled publishing

The existing MongoDB CMS remains the source for manually entered blogs. Scheduled
articles are separately managed in `content/automated-blogs.json` with an
original WebP cover at `public/blog-banners/<slug>.webp`. No database mutation,
anonymous publish endpoint, admin session credential or additional Vercel secret
is introduced. The existing admin lists these articles as GitHub-managed.
Edit or remove a repository-managed article through the repository, not the
MongoDB editor. Existing CMS canonical URLs, aliases and IDs always win.

## Per-run checklist

1. Read main, live blog listing, sitemap and relevant product pages. Check
   prior runs, topics, dates, slug collisions and existing publication. Publish
   at most one original article in each two-day slot. Alternate UAE and Saudi
   Arabia. Do not backfill missed slots or invent an experience/qualification.
2. Research current official sources, write at least 2,000 genuinely useful
   body words in English. Use safe Markdown headings, lists, contextual links
   and FAQs. Preserve product names and regional standards editorial policy.
   Use exactly 5–6 total contextual hyperlinks per article (typically 4–5 internal
   product/category/related article or enquiry links and one verified regional or
   international technical source). No repeated links, keyword stuffing or links
   to unrelated pages. Cite further applicable sources by name in plain text. No unsupported engineering specifications or compliance claims.
3. Create and verify a 1648 x 928 WebP banner matching the established live blog
   style: official locked logo, bright industrial setting and applicable fastener
   image, concise red/navy title, lower feature/contact strip, Request a Quote
   and the confirmed SRK Bolt phone. No platform branding. Use exact slug file name.
4. Append one JSON object to the existing manifest, preserve every existing
   object; use fields `title`, `slug`, `category`, `content`, `excerpt`,
   `coverImage` (relative path), `metaTitle`, `metaDescription`,
   `publishedAt` (ISO UTC with .000Z). Never change history, repo code or
   credentials as part of a routine content release. Do not publish before
   the intended date/time. Validate all records and banner signatures with
   `node --test scripts/automated-blogs.test.mjs`.
5. Commit just the manifest and banner on a new branch from current main.
   Inspect exact diff, wait for the Vercel preview to succeed, merge the PR
   only if checks pass. Wait for production deployment success. Verify the
   canonical public URL, rendered content, cover, crawlable listing link,
   sitemap inclusion and BlogPosting metadata before sharing externally.
   If a commit/write status is uncertain, inspect first; never duplicate.
6. Share the verified article link only through authorized brand accounts.
   Tailor copy to each platform and follow community/platform rules; keep
   unconnected channels as drafts. Verify and report individual outcomes.
   Do not claim Google indexing without Search Console verification.

Production uses the same rendering and sitemap helpers as the MongoDB
articles. Future-dated manifest entries are not shown until their timestamp.

## Owner-authorized historical editorial editions

For an explicitly requested one-off historical issue, set optional `editorialDate`
to the intended earlier calendar date (YYYY-MM-DD). Keep `publishedAt` truthful:
the actual date/time of first online availability. At the owner's request, the public
listing, article header and recent-post dates display only `editorialDate` when
present (otherwise `publishedAt`). Schema, Open Graph dates, and sitemap retain
the actual publication timestamp. The
validator requires unique edition slots, rejects dates on or after publication,
and preserves the one-post-per-regular-slot policy. Never generate historical
editions as part of ordinary scheduled runs or use them to imply historical
indexing. Legacy CMS records and regular automated posts are unaffected.

