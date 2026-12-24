// Editorial content committed to the repository. No credentials or database writes.
export function validateAutomatedBlogs(rows) {
  if (!Array.isArray(rows)) throw new Error("Automated blog manifest must be an array")
  const slugs = new Set()
  const dates = new Set()
  return rows.map((row) => {
    if (!row || typeof row !== "object") throw new Error("Invalid automated blog")
    const required = ["title", "slug", "category", "content", "excerpt", "coverImage", "metaTitle", "metaDescription", "publishedAt"]
    for (const key of required) {
      if (typeof row[key] !== "string" || !row[key].trim()) throw new Error("Missing automated blog field: " + key)
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug) || row.slug.length > 160 || /^[0-9a-f]{24}$/.test(row.slug)) {
      throw new Error("Invalid automated blog slug")
    }
    if (slugs.has(row.slug)) throw new Error("Duplicate automated blog slug: " + row.slug)
    slugs.add(row.slug)
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.000Z$/.test(row.publishedAt) ||
        !Number.isFinite(Date.parse(row.publishedAt)) || new Date(row.publishedAt).toISOString() !== row.publishedAt) {
      throw new Error("Use an ISO UTC publication timestamp")
    }
    // A substantive owner-requested revision keeps the real original publication date.
    if (row.updatedAt !== undefined) {
      if (typeof row.updatedAt !== "string" ||
          !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.000Z$/.test(row.updatedAt) ||
          !Number.isFinite(Date.parse(row.updatedAt)) ||
          new Date(row.updatedAt).toISOString() !== row.updatedAt ||
          Date.parse(row.updatedAt) < Date.parse(row.publishedAt)) {
        throw new Error("Updated date must be a valid ISO UTC timestamp on or after publication")
      }
    }
    if (row.coverImage !== "/blog-banners/" + row.slug + ".webp") throw new Error("Invalid automated blog banner path")
    // Repository articles use Markdown. For safety, reject raw HTML and unsafe link protocols.
    if (/<\s*\/?[a-z][^>]*>/i.test(row.content) || /\]\(\s*(?:javascript|data|vbscript):/i.test(row.content)) {
      throw new Error("Automated blog content must be safe Markdown")
    }
    const words = row.content.replace(/\[[^\]]+\]\([^)]+\)/g, (match) => match.split("](")[0].slice(1))
      .match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) || []
    if (words.length < 2000) throw new Error("Automated blog body below 2000 words: " + row.slug)
    // Owner-requested historical editorial editions are distinct slots, not fabricated publication dates.
    const publicationDate = new Date(Date.parse(row.publishedAt) + 330 * 60_000).toISOString().slice(0, 10)
    if (row.editorialDate !== undefined) {
      if (typeof row.editorialDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.editorialDate) ||
          !Number.isFinite(Date.parse(row.editorialDate)) ||
          new Date(row.editorialDate).toISOString().slice(0, 10) !== row.editorialDate ||
          row.editorialDate >= publicationDate) {
        throw new Error("Editorial date must be a valid date before actual publication")
      }
    }
    const date = row.editorialDate || publicationDate
    if (dates.has(date)) throw new Error("Multiple automated articles on one IST date")
    dates.add(date)
    const result = Object.fromEntries(required.map(key => [key, row[key]]))
    if (row.editorialDate) result.editorialDate = row.editorialDate
    if (row.updatedAt) result.updatedAt = row.updatedAt
    return result
  })
}

export function mergeBlogSources(database, automated) {
  // Existing CMS URLs, including historic slugs and IDs, always take priority.
  const occupied = new Set()
  for (const blog of database) {
    if (blog.slug) occupied.add(blog.slug)
    if (Array.isArray(blog.previousSlugs)) for (const slug of blog.previousSlugs) occupied.add(slug)
    if (blog._id) occupied.add(String(blog._id))
  }
  return [...database, ...automated.filter(b => !occupied.has(b.slug) && !occupied.has(String(b._id)))]
    .sort((left, right) => {
      const timestamp = value => Number.isFinite(new Date(value || 0).getTime()) ? new Date(value || 0).getTime() : 0
      const editionTimestamp = (item) => timestamp(item.editorialDate || item.publishedAt)
      return editionTimestamp(right) - editionTimestamp(left) || timestamp(right.publishedAt) - timestamp(left.publishedAt) ||
        timestamp(right.createdAt) - timestamp(left.createdAt) || String(right._id).localeCompare(String(left._id))
    })
}

