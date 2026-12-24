import { Suspense } from "react"
import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"
import { BRAND_LOGOS, projectCards } from "@/lib/project-brand-content"
import { blogExcerpt, getRecentBlogs, type BlogDocument } from "@/lib/blogs"

function SectionHeading({ id, title, description }: { id: string; title: string; description: string }) {
  return (
    <div className="mx-auto mb-7 max-w-3xl text-center sm:mb-10">
      <h2 id={id} className="text-3xl font-bold text-[#2E1F44] md:text-4xl">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-base">{description}</p>
    </div>
  )
}

function SectionLink({ href, label }: { href: string; label: string }) {
  return (
    <div className="mt-8 text-center sm:mt-10">
      <Link href={href} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#A02222] bg-[#A02222] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2E1F44] hover:border-[#2E1F44] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A02222] sm:text-base">
        {label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  )
}

function ProjectsSection() {
  const featured = [projectCards[0], projectCards[1], projectCards[2], projectCards[4]].filter(Boolean)
  return (
    <section id="home-projects" aria-labelledby="home-projects-title" className="bg-white py-10 sm:py-16">
      <div className="container mx-auto px-4">
        <SectionHeading id="home-projects-title" title="Our Projects" description="Explore selected project references across infrastructure, marine, renewable energy and petrochemical applications." />
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {featured.map((project) => (
            <article key={project.title} className="min-w-0 overflow-hidden rounded-lg border border-[#E4E1F0] bg-white shadow-sm">
              <div className="relative aspect-[4/3] overflow-hidden bg-[#F7F7FA]">
                <img src={project.image} alt={"Illustrative image for " + project.title} className="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
              </div>
              <div className="p-3 sm:p-5">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#A02222] sm:text-xs">{project.badge}</p>
                <h3 className="mt-2 break-words text-sm font-bold leading-snug text-[#2E1F44] sm:text-lg">{project.title}</h3>
                <p className="mt-3 flex items-start gap-1.5 text-[11px] text-gray-600 sm:text-sm">
                  <MapPin className="mt-0.5 h-3 w-3 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
                  <span>{project.location}</span>
                </p>
              </div>
            </article>
          ))}
        </div>
        <SectionLink href="/projects" label="View All Projects" />
      </div>
    </section>
  )
}

function BrandsSection() {
  return (
    <section id="home-brands" aria-labelledby="home-brands-title" className="border-y border-[#E4E1F0] bg-[#F7F7FA] py-10 sm:py-16">
      <div className="container mx-auto px-4">
        <SectionHeading id="home-brands-title" title="Our Brands" description="Selected fastener brands and manufacturers in our sourcing network. Availability depends on your project specifications." />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
          {BRAND_LOGOS.map((brand) => (
            <li key={brand.name} className="min-w-0 rounded-lg border border-[#E4E1F0] bg-white p-3 shadow-sm sm:p-4">
              <div className="flex h-16 items-center justify-center sm:h-20">
                <img src={brand.logo} alt={brand.name + " logo"} className="max-h-full max-w-full object-contain" loading="lazy" decoding="async" />
              </div>
              <p className="mt-3 text-center text-[11px] font-medium leading-snug text-[#2E1F44] sm:text-xs">{brand.name}</p>
            </li>
          ))}
        </ul>
        <SectionLink href="/brands" label="Explore Our Brands" />
      </div>
    </section>
  )
}

function BlogPreviewCard({ post }: { post: BlogDocument }) {
  const excerpt = blogExcerpt(post.excerpt || post.metaDescription || post.content || "", 150)
  const rawDate = post.editorialDate || post.publishedAt
  const parsedDate = rawDate ? new Date(rawDate) : null
  const date = parsedDate && Number.isFinite(parsedDate.getTime()) ? parsedDate : null
  const titleId = "home-blog-" + post._id.toString()
  return (
    <article className="min-w-0 rounded-lg border border-[#E4E1F0] bg-white shadow-sm">
      <Link href={"/blogs/" + (post.slug || post._id.toString())} aria-labelledby={titleId} className="group flex h-full flex-col rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A02222]">
        {post.coverImage && (
          <div className="relative aspect-[1200/628] overflow-hidden rounded-t-lg border-b border-[#E4E1F0] bg-white">
            <img src={post.coverImage} alt={post.title} className="absolute inset-0 h-full w-full object-contain" loading="lazy" decoding="async" />
          </div>
        )}
        <div className="flex flex-1 flex-col p-3 sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#A02222] sm:text-xs">{post.category || "Fastener Guide"}</p>
          <h3 id={titleId} className="mt-2 break-words text-[15px] font-bold leading-snug text-[#2E1F44] transition-colors group-hover:text-[#A02222] sm:text-lg">{post.title}</h3>
          {excerpt && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600 sm:line-clamp-3 sm:text-sm">{excerpt}</p>}
          <div className="mt-auto pt-3">
            {date && (
              <time dateTime={date.toISOString()} className="block text-[10px] text-gray-500 sm:text-xs">
                {post.editorialDate ? "Editorial edition: " : ""}
                {date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}
              </time>
            )}
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#A02222] group-hover:underline sm:text-sm">
              Read More <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}

async function LatestBlogs() {
  let posts: BlogDocument[] = []
  try {
    posts = await getRecentBlogs(4)
  } catch (error) {
    // Keep the rest of the homepage available in the event of a CMS outage.
    console.error("Unable to load homepage blog previews:", error)
  }
  return posts.length ? (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {posts.map((post) => <BlogPreviewCard key={post._id.toString()} post={post} />)}
    </div>
  ) : (
    <p className="text-center text-sm text-gray-600">Explore our blog for technical guides and procurement insights.</p>
  )
}

function BlogSection() {
  return (
    <section id="home-blog" aria-labelledby="home-blog-title" className="bg-white py-10 sm:py-16">
      <div className="container mx-auto px-4">
        <SectionHeading id="home-blog-title" title="Blog" description="Practical fastener selection, standards and procurement guides for engineers and buyers across the UAE and Saudi Arabia." />
        <Suspense fallback={<p className="text-center text-sm text-gray-600">Loading latest articles…</p>}>
          <LatestBlogs />
        </Suspense>
        <SectionLink href="/blogs" label="View All Blogs" />
      </div>
    </section>
  )
}

export default function HomepageSections() {
  return (
    <>
      <ProjectsSection />
      <BrandsSection />
      <BlogSection />
    </>
  )
}
