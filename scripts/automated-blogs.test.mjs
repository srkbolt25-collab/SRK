import test from "node:test"
import assert from "node:assert/strict"
import { validateAutomatedBlogs, mergeBlogSources } from "../lib/automated-blog-content.mjs"
import { readFileSync } from "node:fs"
const fixture = (slug, publishedAt = "2026-12-24T04:30:00.000Z") => ({
  slug, title: "Fixture guide", category: "Fastener Insights",
  content: "fixture words ".repeat(1001), excerpt: "Test excerpt",
  coverImage: "/blog-banners/" + slug + ".webp", metaTitle: "Fixture",
  metaDescription: "Test description", publishedAt
})
test("empty manifest changes no articles", () => {
  assert.deepEqual(validateAutomatedBlogs([]), [])
  assert.deepEqual(mergeBlogSources([{slug:"old", _id:"a"}], []), [{slug:"old", _id:"a"}])
})
test("valid article accepted, extra fields discarded", () => {
  const row = fixture("new-guide")
  assert.deepEqual(validateAutomatedBlogs([{...row, source:"bad"}]), [row])
})
test("reject duplicate slug, same IST date, short body, unsafe content and invalid cover", () => {
  const row = fixture("new-guide")
  assert.throws(() => validateAutomatedBlogs([row, row]))
  assert.throws(() => validateAutomatedBlogs([row, fixture("other-guide")]))
  assert.throws(() => validateAutomatedBlogs([{...row, content:"too short"}]))
  assert.throws(() => validateAutomatedBlogs([{...row, content:row.content+"<script>alert(1)</script>"}]))
  assert.throws(() => validateAutomatedBlogs([{...row, coverImage:"/wrong.webp"}]))
  assert.throws(() => validateAutomatedBlogs([{...row, publishedAt:"2026-02-30T00:00:00.000Z"}]))
})
test("CMS canonical, previous slugs, and ID win, then merge and sort newest first", () => {
  const db = [{slug:"old", previousSlugs:["alias"], _id:"a", publishedAt:"2026-12-22T04:30:00.000Z"}]
  const git = [ {slug:"old", _id:"b"}, {slug:"alias", _id:"c"}, {slug:"different", _id:"a"}, {...fixture("new-guide"), _id:"d"} ]
  assert.deepEqual(mergeBlogSources(db, git).map(x=>x.slug), ["new-guide","old"])
})
test("committed manifest passes validation and every banner exists with WebP signature", () => {
  const rows = validateAutomatedBlogs(JSON.parse(readFileSync(new URL("../content/automated-blogs.json", import.meta.url),"utf8")))
  for (const row of rows) {
    const image = readFileSync(new URL("../public" + row.coverImage, import.meta.url))
    assert.equal(image.toString("ascii", 0, 4), "RIFF")
    assert.equal(image.toString("ascii", 8, 12), "WEBP")
  }
})

test("historical editions retain actual publishedAt and occupy separate earlier slots", () => {
  const row = fixture("historical-edition", "2026-12-23T15:00:00.000Z")
  const normal = fixture("regular-edition", "2026-12-23T15:01:00.000Z")
  const earlier = {...row, editorialDate:"2026-12-16"}
  const later = {...row, slug:"second-edition", coverImage:"/blog-banners/second-edition.webp", editorialDate:"2026-12-22"}
  assert.deepEqual(validateAutomatedBlogs([normal, earlier, later]), [normal, earlier, later])
  assert.deepEqual(mergeBlogSources([], [normal, earlier, later]).map(x=>x.slug), [normal.slug, later.slug, earlier.slug])
  assert.throws(() => validateAutomatedBlogs([normal, {...row, editorialDate:"2026-12-23"}]))
  assert.throws(() => validateAutomatedBlogs([{...row, editorialDate:"2026-12-24"}]))
  assert.throws(() => validateAutomatedBlogs([{...row, editorialDate:"2026-02-30"}]))
  assert.throws(() => validateAutomatedBlogs([earlier, {...later, editorialDate:"2026-12-16"}]))
})


test("substantive revisions preserve publication date and record an independent modification date", () => {
  const row = fixture("revised-guide")
  const changed = { ...row, updatedAt: "2026-12-24T05:00:00.000Z" }
  assert.deepEqual(validateAutomatedBlogs([changed]), [changed])
  assert.throws(() => validateAutomatedBlogs([{...changed, updatedAt:"2026-12-23T05:00:00.000Z"}]))
  assert.throws(() => validateAutomatedBlogs([{...changed, updatedAt:"2026-02-30T05:00:00.000Z"}]))
  assert.throws(() => validateAutomatedBlogs([{...changed, updatedAt:"today"}]))
})

test("the three revised December editions have six unique contextual links", () => {
  const rows = JSON.parse(readFileSync(new URL("../content/automated-blogs.json", import.meta.url), "utf8"))
  for (const slug of ["din-6921-flange-bolts-saudi-arabia", "nylon-insert-vs-all-metal-lock-nuts-uae", "din-3570-u-bolts-pipe-support-saudi-arabia"]) {
    const row = rows.find(r => r.slug === slug)
    const links = [...row.content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map(m => m[1])
    assert.equal(links.length, 6)
    assert.equal(new Set(links).size, 6)
    assert.equal(links.filter(url => url.startsWith("https://www.srkbolt.com/view-details/")).length, 3)
  }
})
