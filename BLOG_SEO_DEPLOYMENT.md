# SRK Bolt blog SEO update — 23 December 2026

## Scope
- Server-rendered blog cards using the existing MongoDB collection; only banner interactions remain client-side.
- Existing admin creates public records directly. No new publication workflow or private/draft status was invented.
- Dynamic XML sitemap uses the same article database query; no hardcoded article list. Existing static paths, country and product URLs are retained. No fake last-modified dates.
- Existing slugs preserved on edits unless the user explicitly submits a new slug. Legacy missing slugs are repaired using existing collision checks; aliases receive a permanent redirect to the canonical slug.
- Explicit www HTTPS canonicals; BlogPosting/Breadcrumb schema uses existing content, author, image, logo and dates. Empty/invalid source values are not invented.
- Existing robots.txt and admin access controls unchanged.

## Before merge
Run npm ci, npm run build and node --test scripts/audit-blog-seo.test.mjs locally or in CI. Check environment variables already configured for MongoDB, without sharing credentials. Preview deploy and verify HTML response. The project currently ignores type/lint errors at build; run npx tsc --noEmit separately where possible.

## After manual deployment
Run node scripts/audit-blog-seo.mjs https://www.srkbolt.com > blog-audit.json
Verify all public article URLs are included in initial HTML and sitemap. Before changes, 30 listing URLs versus 20 sitemap article URLs were observed; live totals can change as content changes.

For Google indexing, connect/verify the domain or URL-prefix property in Search Console. Submit https://www.srkbolt.com/sitemap.xml. Use URL Inspection for priority pages. To run the read-only API audit locally, set GSC_PROPERTY=sc-domain:srkbolt.com (or https://www.srkbolt.com/) and a short-lived GSC_ACCESS_TOKEN with webmasters.readonly permission in the local environment, never commit tokens. Run the same script. If absent/unavailable, Google status is NOT VERIFIED, not a claim of indexing.

No production deployment or GSC submission is part of this Git change.
