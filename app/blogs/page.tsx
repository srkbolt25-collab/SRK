import Layout from "@/components/Layout"
import Link from "next/link"
import { ArrowRight, Calendar, Clock, Search } from "lucide-react"
import { getPublishedBlogs, type BlogDocument } from "@/lib/blogs"

export const dynamic = "force-dynamic"

const productLinks = [
  { label: "Bolts", href: "/bolts" },
  { label: "Nuts", href: "/nuts" },
  { label: "Washers", href: "/washers" },
  { label: "Screws", href: "/screws" },
  { label: "Hook & Eye", href: "/hook-eye" },
  { label: "Rivets & Inserts", href: "/rivets" },
  { label: "Heavy Load", href: "/attachments" },
  { label: "Other Products", href: "/other" },
]

// Presentation only: keep article content, URLs, and publication dates unchanged.
function plainText(value: string): string {
  return value
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/&(?:nbsp|#160);/gi, " ")
    .replace(/&(?:amp|#38);/gi, "&")
    .replace(/&(?:lt|#60);/gi, "<")
    .replace(/&(?:gt|#62);/gi, ">")
    .replace(/&(?:quot|#34);/gi, '"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
}

function blogHref(post: BlogDocument) {
  return "/blogs/" + (post.slug || post._id.toString())
}

function BlogCard({ post }: { post: BlogDocument }) {
  const body = plainText(post.content || "")
  const description = plainText(post.excerpt || "") || plainText(post.metaDescription || "") || body
  const preview = description.length > 240 ? description.slice(0, 240).replace(/\s+\S*$/, "").trimEnd() + "…" : description
  const readingMinutes = body ? Math.max(1, Math.ceil(body.split(/\s+/).length / 225)) : null
  const displayDate = post.editorialDate || post.publishedAt
  const date = displayDate ? new Date(displayDate) : null
  const validDate = date && Number.isFinite(date.getTime()) ? date : null
  const titleId = "blog-title-" + post._id.toString()

  return (
    <article className="group min-w-0 border-b border-[#E4E1F0] pb-5 sm:pb-9">
      <Link href={blogHref(post)} aria-labelledby={titleId} className="flex h-full flex-col rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A02222]">
        {post.coverImage && (
          <div className="relative aspect-[1200/628] w-full overflow-hidden rounded-md bg-white ring-1 ring-[#E4E1F0]">
            {/* Existing banners have different aspect ratios: contain keeps all lettering visible. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.coverImage}
              alt={post.title}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-contain object-center"
            />
          </div>
        )}
        <div className={post.coverImage ? "mt-3 flex flex-1 flex-col sm:mt-5" : "flex flex-1 flex-col"}>
          <p className="mb-2 break-words text-[10px] font-bold uppercase tracking-[0.08em] sm:mb-3 sm:text-[11px] sm:tracking-[0.16em] text-[#A02222]">
            {post.category || "Fastener Guide"}
          </p>
          <h2 id={titleId} className="break-words text-[15px] font-extrabold leading-snug sm:text-xl md:text-[23px] md:leading-tight text-[#2E1F44] transition-colors group-hover:text-[#A02222]">
            {post.title}
          </h2>
          {preview && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed sm:mt-4 sm:line-clamp-3 sm:text-[15px] sm:leading-7 text-gray-600">{preview}</p>
          )}
          <div className="mt-auto pt-3 sm:pt-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-gray-600 sm:gap-x-5 sm:gap-y-2 sm:text-xs">
              {validDate && (
                <span className="inline-flex min-w-0 items-center gap-1 sm:gap-2">
                  <Calendar className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                  <time dateTime={validDate.toISOString()}>
                    {post.editorialDate ? "Editorial edition: " : ""}
                    {validDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })}
                  </time>
                </span>
              )}
              {readingMinutes !== null && (
                <span className="inline-flex min-w-0 items-center gap-1 sm:gap-2">
                  <Clock className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                  {readingMinutes} min read
                </span>
              )}
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#A02222] group-hover:underline sm:mt-4 sm:gap-2 sm:text-sm">
              Read More <ArrowRight className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}

const panelClass = "rounded-lg border border-[#E4E1F0] bg-white p-6 shadow-sm"
const panelHeading = "mb-5 text-center text-xs font-bold uppercase tracking-[0.15em] text-gray-600"

function BlogSearch({ id, query }: { id: string; query: string }) {
  return (
    <section className={panelClass}>
      <h2 className={panelHeading}>Search</h2>
      <form action="/blogs" method="get" role="search" className="flex items-center rounded-md border border-[#E4E1F0] focus-within:ring-2 focus-within:ring-[#A02222]/30">
        <label htmlFor={id} className="sr-only">Search articles</label>
        <input id={id} type="search" name="q" defaultValue={query} maxLength={120} placeholder="Search articles..." className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-gray-800 outline-none placeholder:text-gray-500" />
        <button type="submit" aria-label="Search articles" className="shrink-0 p-2.5 text-gray-600 hover:text-[#A02222] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A02222]">
          <Search className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
    </section>
  )
}

export default async function BlogsPage({
  searchParams,
}: {
  searchParams?: { q?: string | string[] }
}) {
  const blogs = await getPublishedBlogs()
  const rawQuery = searchParams?.q
  const query = (Array.isArray(rawQuery) ? rawQuery[0] || "" : rawQuery || "").trim().slice(0, 120)
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  const visibleBlogs = terms.length
    ? blogs.filter((post) => {
        const haystack = [post.title, post.category, post.excerpt, post.metaDescription, plainText(post.content || "")].join(" ").toLowerCase()
        return terms.every((term) => haystack.includes(term))
      })
    : blogs

  return (
    <Layout>
      <header className="border-b border-[#E4E1F0] bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A02222]">Blog</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#2E1F44] sm:text-5xl">
            Fastener Blog &amp; Technical Guides
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-8 text-gray-600 sm:text-lg">
            Practical guides to industrial fasteners, material selection, coatings, specifications and procurement for projects across the UAE and Saudi Arabia.
          </p>
        </div>
      </header>

      <section className="bg-white py-10 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <div className="mb-8 lg:hidden"><BlogSearch id="blog-search-mobile" query={query} /></div>
            {query && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E1F0] pb-4">
                <p className="min-w-0 break-words text-sm text-gray-600">
                  {visibleBlogs.length} {visibleBlogs.length === 1 ? "article" : "articles"} for &ldquo;{query}&rdquo;
                </p>
                <Link href="/blogs" className="text-sm font-semibold text-[#A02222] hover:underline">Clear search</Link>
              </div>
            )}
            {visibleBlogs.length === 0 ? (
              <div className="rounded-lg border border-[#E4E1F0] p-8 text-center text-gray-600">
                {query ? (
                  <>
                    <p>No matching articles. Try another product, material or application.</p>
                    <Link href="/blogs" className="mt-4 inline-block font-semibold text-[#A02222] hover:underline">View all articles</Link>
                  </>
                ) : (
                  <p>New technical guides and procurement insights are being prepared. Check back for more articles.</p>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8 md:gap-x-9 md:gap-y-10">
                {visibleBlogs.map((post) => <BlogCard key={post._id.toString()} post={post} />)}
              </div>
            )}
          </div>

          <aside aria-label="Blog resources" className="min-w-0 space-y-8">
            <div className="hidden lg:block"><BlogSearch id="blog-search-desktop" query={query} /></div>

            <section className={panelClass}>
              <h2 className={panelHeading}>Explore Our Products</h2>
              <ul className="divide-y divide-[#E4E1F0]">
                {productLinks.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href} className="block py-3 text-sm font-semibold text-gray-700 transition-colors hover:text-[#A02222]">{label}</Link>
                  </li>
                ))}
              </ul>
              <Link href="/products" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#A02222] hover:underline">
                View All Products <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>

            {blogs.length > 0 && (
              <section className={panelClass}>
                <h2 className={panelHeading}>Recent Posts</h2>
                <ul className="divide-y divide-[#E4E1F0]">
                  {blogs.slice(0, 5).map((post) => (
                    <li key={post._id.toString()}>
                      <Link href={blogHref(post)} className="block py-3 text-sm font-semibold leading-6 text-gray-700 transition-colors hover:text-[#A02222]">{post.title}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="rounded-lg bg-[#2E1F44] p-6 text-white">
              <h2 className="text-xl font-bold">Need help selecting fasteners?</h2>
              <p className="mt-3 text-sm leading-6 text-white/85">Share your specifications, quantities and project location with our team.</p>
              <Link href="/rfq" className="mt-5 flex w-full items-center justify-center gap-2 rounded-md bg-[#A02222] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#861b1b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Request a Quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>
          </aside>
        </div>
      </section>
    </Layout>
  )
}
