import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getFlashVente } from "../../actions"
import FlashVenteContent from "../../FlashVenteContent"

export default async function FlashCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    const data = await getFlashVente()
    if (data.status !== "ACTIVE" || data.items.length === 0) {
        redirect("/boutique")
    }
    const allProducts = data.items.map(i => i.product)
    const matchedCat = allProducts.find(p => p.category.slug === slug)?.category ?? null
    const initialCategoryId = matchedCat?.id ?? null

    return (
        <Suspense>
            <FlashVenteContent
                initialItems={data.items}
                expiresAt={data.expiresAt ?? null}
                initialCategoryId={initialCategoryId}
            />
        </Suspense>
    )
}