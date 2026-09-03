import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getLivePromotions, checkExpiredPromotions } from "../../actions"
import PromotionsContent from "../../PromotionsContent"

export default async function PromoCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    await checkExpiredPromotions()
    const data = await getLivePromotions()
    if (!data.promotions || data.promotions.length === 0) {
        redirect("/boutique")
    }
    const matchedCat = data.products.find(p => p.category.slug === slug)?.category ?? null
    const initialCategoryId = matchedCat?.id ?? null

    return (
        <Suspense>
            <PromotionsContent
                initialData={data}
                initialCategoryId={initialCategoryId}
            />
        </Suspense>
    )
}