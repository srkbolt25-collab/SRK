import { ObjectId, type Document } from "mongodb"
import { getCollection } from "@/lib/mongodb"
import { slugify } from "@/lib/slugify"

export type BlogDocument = Document & {
  _id: ObjectId
  title: string
  slug?: string
  previousSlugs?: string[]
  excerpt?: string
  category: string
  content: string
  coverImage?: string
  publishedAt?: string
  metaTitle?: string
  metaDescription?: string
  createdAt?: string
  updatedAt?: string
}

export function blogExcerpt(content: string, maxLength = 160) {
  const plain = content
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\*\*/g, "")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/[#>*_`~-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
  return plain.length > maxLength ? `${plain.slice(0, maxLength - 1).trim()}…` : plain
}

// The current admin creates public articles directly (no draft/status field).
// Use one query for the listing, sitemap and recent articles.
export async function getPublishedBlogs(limit?: number): Promise<BlogDocument[]> {
  const collection = await getCollection("blogs")
  const cursor = collection.find({}).sort({ publishedAt: -1, createdAt: -1, _id: -1 })
  if (typeof limit === "number" && limit > 0) cursor.limit(limit)
  const blogs = await cursor.toArray() as BlogDocument[]
  // Only repair legacy records that do not already have a slug.
  for (let i = 0; i < blogs.length; i++) blogs[i] = await ensureBlogSlug(blogs[i])
  return blogs
}

async function ensureBlogSlug(blog: BlogDocument): Promise<BlogDocument> {
  if (blog.slug) return blog
  const collection = await getCollection("blogs")
  const slug = await getUniqueBlogSlug(blog.title, slugify(blog.title) || ("blog-" + blog._id.toString()), blog._id)
  // Do not change the real article modification time when repairing a route.
  const result = await collection.updateOne(
    { _id: blog._id, $or: [{ slug: { $exists: false } }, { slug: "" }, { slug: null }] },
    { $set: { slug } },
  )
  if (result.matchedCount) {
    blog.slug = slug
    return blog
  }
  // Another request may have repaired this record already.
  const current = await collection.findOne({ _id: blog._id }) as BlogDocument | null
  if (!current?.slug) throw new Error("Unable to establish a canonical blog slug")
  return current
}

export async function getBlogByIdentifier(identifier: string): Promise<BlogDocument | null> {
  const collection = await getCollection("blogs")
  // Prefer the current canonical slug over old aliases.
  let blog = await collection.findOne({ slug: identifier }) as BlogDocument | null
  if (!blog) blog = await collection.findOne({ previousSlugs: identifier }) as BlogDocument | null
  if (!blog && ObjectId.isValid(identifier)) {
    blog = await collection.findOne({ _id: new ObjectId(identifier) }) as BlogDocument | null
  }
  if (!blog) {
    const legacy = await collection.find({ $or: [{ slug: { $exists: false } }, { slug: "" }, { slug: null }] }).toArray()
    blog = (legacy.find((item) => slugify(String(item.title || "")) === identifier) as BlogDocument | undefined) || null
  }
  return blog ? ensureBlogSlug(blog) : null
}

export async function getRecentBlogs(limit = 5): Promise<BlogDocument[]> {
  return getPublishedBlogs(limit)
}

export async function getUniqueBlogSlug(title: string, requestedSlug?: string, excludeId?: ObjectId) {
  const collection = await getCollection("blogs")
  const base = slugify(requestedSlug || title) || `article-${Date.now()}`
  let candidate = base
  let suffix = 2

  const queryFor = (slug: string) => {
    const slugCollision = { $or: [{ slug }, { previousSlugs: slug }] }
    return excludeId
      ? { $and: [slugCollision, { _id: { $ne: excludeId } }] }
      : slugCollision
  }

  while (await collection.findOne(queryFor(candidate))) {
    candidate = `${base}-${suffix++}`
  }

  return candidate
}
