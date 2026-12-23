import type { MetadataRoute } from "next"
import { getCollection } from "@/lib/mongodb"
import { countryMarkets } from "@/lib/countryMarkets"
import { createSlug } from "@/lib/slug"
import { getPublishedBlogs } from "@/lib/blogs"

const SITE_URL = "https://www.srkbolt.com"

// Next.js 14 caches sitemap metadata routes unless made dynamic.
export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "", "/about", "/products", "/bolts", "/nuts", "/washers", "/screws", "/hook-eye",
    "/rivets", "/attachments", "/other", "/industries", "/projects", "/brands", "/certificates", "/blogs",
    "/careers", "/join-us", "/contact", "/rfq", "/countries", "/privacy", "/terms", "/sitemap",
  ]

  const entries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${SITE_URL}${path || "/"}`,
    changeFrequency: path === "" || path === "/products" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/products" ? 0.9 : 0.7,
  }))

  for (const market of countryMarkets) {
    entries.push({
      url: `${SITE_URL}/${market.slug}/products`,
      changeFrequency: "weekly",
      priority: 0.85,
    })
  }

  try {
    const products = await (await getCollection("products"))
      .find({}, { projection: { name: 1, slug: 1, updatedAt: 1 } })
      .toArray()

    for (const product of products) {
      const slug = String(product.slug || createSlug(String(product.name || ""))).trim()
      if (!slug) continue
      entries.push({
        url: `${SITE_URL}/view-details/${slug}`,
        ...(product.updatedAt && Number.isFinite(new Date(product.updatedAt).getTime()) ? { lastModified: new Date(product.updatedAt) } : {}),
        changeFrequency: "monthly",
        priority: 0.75,
      })
    }

    const blogs = await getPublishedBlogs()
    for (const blog of blogs) {
      if (!blog.slug) throw new Error("Blog slug missing")
      const modified = blog.updatedAt || blog.publishedAt || blog.createdAt
      const lastModified = modified ? new Date(modified) : undefined
      entries.push({
        url: `${SITE_URL}/blogs/${blog.slug}`,
        ...(lastModified && Number.isFinite(lastModified.getTime()) ? { lastModified } : {}),
        changeFrequency: "monthly",
        priority: 0.8,
      })
    }
  } catch (error) {
    // Do not serve a misleading partial sitemap when the database is unavailable.
    throw error
  }

  return Array.from(new Map(entries.map(entry => [entry.url, entry])).values())
}
