import Layout from "@/components/Layout"
import Link from "next/link"
import BlogBanner from "./BlogBanner"
import { getPublishedBlogs } from "@/lib/blogs"

// Next 14: read current MongoDB articles on each request, not after hydration.
export const dynamic = "force-dynamic"

// Convert rich HTML blog content into a readable plain-text card summary.
// This is presentation-only: it never changes saved blog content.
function plainTextExcerpt(value: string): string {
  return value
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\s*br\s*\/?\s*>/gi, " ")
    .replace(/<\/\s*(?:p|div|h[1-6]|li|blockquote)\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|#160);/gi, " ")
    .replace(/&(?:amp|#38);/gi, "&")
    .replace(/&(?:lt|#60);/gi, "<")
    .replace(/&(?:gt|#62);/gi, ">")
    .replace(/&(?:quot|#34);/gi, '\"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
}

export default async function BlogsPage() {
  const blogs = await getPublishedBlogs()
  return (
    <Layout>
      <BlogBanner />
      <section className="py-16 bg-[#F7F7FA]">
        <div className="container mx-auto px-4">
          {blogs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E4E1F0] px-6 py-12 text-center max-w-3xl mx-auto text-[#2E1F44]/70">
              New technical guides and procurement insights are being prepared. Check back for articles on fastener standards, grades, materials, coatings, applications and sourcing across the UAE, GCC, Iraq and Jordan.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {blogs.map((post) => {
                const previewSource =
                  (post.content && post.content.trim().length > 0 ? post.content : post.excerpt || "") || ""
                const previewText = plainTextExcerpt(previewSource)
                const preview =
                  previewText.length > 150 ? `${previewText.slice(0, 150).trimEnd()}…` : previewText
                const displayDate = post.editorialDate || post.publishedAt
                const formattedDate = displayDate
                  ? new Date(displayDate).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "Asia/Kolkata",
                  })
                  : ""

                return (
                  <Link href={`/blogs/${post.slug || post._id.toString()}`} key={post._id.toString()} className="group">
                    <article
                      className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-md"
                    >
                      <div className="p-6">
                        <span className="inline-block bg-[#FCE9E9] text-[#A02222] uppercase tracking-[0.2em] text-[10px] font-bold px-3 py-1 rounded mb-4">
                          {post.category}
                        </span>

                        {post.coverImage && (
                          <div className="mb-4 rounded-lg overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={post.coverImage}
                              alt={post.title}
                              className="w-full h-48 object-contain transition-transform duration-300 group-hover:scale-105"
                            />
                          </div>
                        )}

                        <h2 className="text-xl font-semibold text-[#2E1F44] leading-tight mb-3 group-hover:text-[#A02222] transition-colors">
                          {post.title}
                        </h2>

                        <p className="text-[#2E1F44]/70 text-sm leading-relaxed mb-4 line-clamp-3">
                          {preview}
                        </p>

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-[#2E1F44]/50">{post.editorialDate ? "Editorial edition: " : ""}{formattedDate}</span>
                          <span className="text-[#A02222] font-semibold uppercase tracking-wider text-xs group-hover:underline">
                            Read More
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </Layout>
  )
}
