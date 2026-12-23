// Read-only: node scripts/audit-blog-seo.mjs [origin]
// Optional GSC_ACCESS_TOKEN and GSC_PROPERTY (both) perform URL Inspection.
import { pathToFileURL } from "node:url"

const production = "https://www.srkbolt.com"
const blogPath = /^\/blogs\/[^/]+$/
const decode = s => s.replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
const attributes = s => Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/g)].map(m => [m[1].toLowerCase(), decode(m[2] ?? m[3] ?? m[4])]))
const pathOf = (value, origin) => {
  try {
    const url = new URL(value, origin)
    if ([new URL(origin).hostname, "www.srkbolt.com"].includes(url.hostname) && blogPath.test(url.pathname) && !url.search && !url.hash) return url.pathname
  } catch {}
}
export function inspectHTML(html, origin) {
  const json = []; let invalidJSON = 0
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (attributes(m[1]).type?.toLowerCase() !== "application/ld+json") continue
    try { const j = JSON.parse(m[2]); json.push(...(Array.isArray(j) ? j : j["@graph"] || [j])) }
    catch { invalidJSON++ }
  }
  const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<template\b[^>]*>[\s\S]*?<\/template\s*>/gi, "")
  const links = [...new Set([...body.matchAll(/<a\b([^>]*)>/gi)].map(m => attributes(m[1]).href).filter(Boolean).map(x => pathOf(x, origin)).filter(Boolean))]
  const canonicals = [...body.matchAll(/<link\b([^>]*)>/gi)].map(m => attributes(m[1])).filter(a => a.rel?.toLowerCase().split(/\s+/).includes("canonical")).map(a => a.href)
  const noindex = [...body.matchAll(/<meta\b([^>]*)>/gi)].map(m => attributes(m[1])).some(a => ["robots", "googlebot"].includes(a.name?.toLowerCase()) && /\b(noindex|none)\b/i.test(a.content || ""))
  const articles = json.filter(s => ["BlogPosting", "Article"].includes(s?.["@type"]))
  return { links, canonicals, noindex, invalidJSON, articles, breadcrumb: json.some(s => s?.["@type"] === "BreadcrumbList") }
}
export const sitemapURLs = xml => [...xml.matchAll(/<loc\b[^>]*>\s*([^<]+?)\s*<\/loc>/gi)].map(m => decode(m[1]))
async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(25000) })
  return { status: r.status, text: await r.text(), robots: r.headers.get("x-robots-tag") || "" }
}
async function inspectGoogle(url, token, siteUrl) {
  try {
    const r = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
      method: "POST", headers: { authorization: "Bearer " + token, "content-type": "application/json" },
      body: JSON.stringify({ inspectionUrl: url, siteUrl, languageCode: "en-US" }),
      signal: AbortSignal.timeout(25000),
    })
    if (!r.ok) return { status: "NOT VERIFIED", apiError: r.status }
    const x = (await r.json()).inspectionResult?.indexStatusResult
    return x ? { verdict: x.verdict, coverageState: x.coverageState, indexingState: x.indexingState, lastCrawlTime: x.lastCrawlTime, googleCanonical: x.googleCanonical, userCanonical: x.userCanonical } : { status: "NOT VERIFIED" }
  } catch { return { status: "NOT VERIFIED", apiError: "request failed" } }
}
async function main() {
  const origin = new URL(process.argv[2] || production).origin
  const [listing, xml, robots] = await Promise.all([get(origin + "/blogs"), get(origin + "/sitemap.xml"), get(origin + "/robots.txt")])
  const html = inspectHTML(listing.text, origin)
  const urls = sitemapURLs(xml.text)
  const mapped = [...new Set(urls.filter(u => u.startsWith(production + "/blogs/")).map(u => pathOf(u, production)).filter(Boolean))]
  const paths = [...new Set([...html.links, ...mapped])]
  const errors = []
  if (listing.status !== 200 || !html.links.length) errors.push("No crawlable article listing")
  if (html.canonicals.length !== 1 || html.canonicals[0] !== production + "/blogs") errors.push("Listing canonical incorrect")
  if (html.noindex || /\b(noindex|none)\b/i.test(listing.robots)) errors.push("Listing noindex")
  if (xml.status !== 200 || !urls.includes(production + "/blogs")) errors.push("Sitemap unavailable or missing /blogs")
  if (robots.status !== 200 || !robots.text.includes(production + "/sitemap.xml")) errors.push("Robots sitemap declaration missing")
  const missingFromSitemap = html.links.filter(p => !mapped.includes(p))
  const missingFromHTML = mapped.filter(p => !html.links.includes(p))
  if (missingFromSitemap.length || missingFromHTML.length) errors.push("Listing/sitemap mismatch")
  const token = process.env.GSC_ACCESS_TOKEN
  const property = process.env.GSC_PROPERTY
  const useGSC = origin === production && Boolean(token) && ["sc-domain:srkbolt.com", production + "/"].includes(property)
  const reports = []
  let gscBlocked = false
  for (const path of paths) {
    const canonical = production + path
    const row = { url: canonical, listed: html.links.includes(path), sitemap: mapped.includes(path), issues: [] }
    try {
      const res = await get(origin + path)
      const doc = inspectHTML(res.text, origin)
      row.http = res.status
      if (res.status !== 200) row.issues.push("HTTP " + res.status)
      if (doc.canonicals.length !== 1 || doc.canonicals[0] !== canonical) row.issues.push("canonical incorrect")
      if (doc.noindex || /\b(noindex|none)\b/i.test(res.robots)) row.issues.push("noindex")
      if (doc.articles.length !== 1 || doc.invalidJSON || !doc.breadcrumb) row.issues.push("article/breadcrumb JSON-LD")
      if (doc.articles.length === 1) for (const field of ["headline","datePublished","dateModified","author","publisher","image","mainEntityOfPage"]) {
        if (!doc.articles[0][field]) row.issues.push("schema missing " + field)
      }
    } catch { row.issues.push("HTTP request failed") }
    row.google = useGSC && !gscBlocked ? await inspectGoogle(canonical, token, property) : { status: "NOT VERIFIED" }
    if ([401, 403, 429].includes(row.google.apiError)) gscBlocked = true
    if (row.issues.length) errors.push(canonical + ": " + row.issues.join("; "))
    reports.push(row)
  }
  console.log(JSON.stringify({ origin, initialHtmlLinks: html.links.length, sitemapArticles: mapped.length, missingFromSitemap, missingFromHTML, googleIndexingChecked: useGSC && !gscBlocked, reports, errors }, null, 2))
  process.exitCode = errors.length || gscBlocked ? 1 : 0
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error(e.message); process.exitCode = 1 })
