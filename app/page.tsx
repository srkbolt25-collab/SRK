import HomepageClient from "./HomepageClient"
import HomepageSections from "@/components/HomepageSections"

// Use the same published article data as the crawlable blog listing.
export const dynamic = "force-dynamic"

export default function HomePage() {
  return (
    <HomepageClient>
      <HomepageSections />
    </HomepageClient>
  )
}
