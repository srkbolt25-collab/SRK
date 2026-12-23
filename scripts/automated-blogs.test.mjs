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
