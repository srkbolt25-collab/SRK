import { test } from "node:test"
import assert from "node:assert/strict"
import { inspectHTML, sitemapURLs } from "./audit-blog-seo.mjs"
const site = "https://www.srkbolt.com"
test("recognizes real anchors, not JavaScript strings", () => {
  const d = inspectHTML('<a href="/blogs/real">Real</a><script>const fake = \'<a href="/blogs/fake">\'</script>', site)
  assert.deepEqual(d.links, ["/blogs/real"])
})
test("detects canonical and noindex", () => {
  const d = inspectHTML('<link rel="canonical" href="'+site+'/blogs"><meta name="robots" content="noindex,follow">', site)
  assert.deepEqual(d.canonicals, [site+"/blogs"])
  assert.equal(d.noindex, true)
})
test("recognizes Article and Breadcrumb graph", () => {
  const d = inspectHTML('<script type="application/ld+json">{"@graph":[{"@type":"BlogPosting"},{"@type":"BreadcrumbList"}]}</script>', site)
  assert.equal(d.articles.length, 1)
  assert.equal(d.breadcrumb, true)
})
test("extracts canonical XML URLs", () => {
  assert.deepEqual(sitemapURLs("<urlset><url><loc>"+site+"/blogs/real</loc></url></urlset>"), [site+"/blogs/real"])
})
