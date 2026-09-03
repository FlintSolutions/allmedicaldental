import BoutiqueContent from "@/app/boutique/BoutiqueContent"
import { Suspense } from "react"

export default async function ProductCategoryPage({ params }: { params: Promise<{ slug: string[] }> }) {
    const { slug } = await params
    const lastSlug = slug[slug.length - 1]
    return (
        <Suspense>
            <BoutiqueContent initialSlug={lastSlug} />
        </Suspense>
    )
}