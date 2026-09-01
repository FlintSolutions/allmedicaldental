import BoutiqueContent from "@/app/boutique/BoutiqueContent"
import { Suspense } from "react"

export default async function ProductCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return (
    <Suspense>
      <BoutiqueContent initialSlug={slug} />
    </Suspense>
  )
}