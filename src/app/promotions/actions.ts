"use server"

const API = process.env.API_URL

export type PromoProduct = {
  id: number
  title: string
  slug: string
  status: string
  description: string | null
  categoryId: number
  category: { id: number; name: string; slug: string }
  images: { id: number; url: string; isPrimary: boolean; order: number }[]
  variants: {
    id: number
    label: string
    priceParticulier: number
    discountParticulier: number | null
    moqParticulier: number
    moqPro: number
    stock: number
    isActive: boolean
    pricingTiers: {
      id: number
      minQty: number
      maxQty: number | null
      pricePro: number
      discountPro: number | null
    }[]
  }[]
  reviews: { id: number; rating: number }[]
}

export type LivePromotion = {
  id: number
  title: string
  expiresAt: string
  status: string
  items: {
    id: number
    productId: number
    variantId: number
  }[]
}

export type PromotionsResponse = {
  promotions: LivePromotion[]
  products: PromoProduct[]
}

export async function getLivePromotions(): Promise<PromotionsResponse> {
  try {
    const res = await fetch(`${API}/promotions/live`, { cache: "no-store" })
    if (!res.ok) return { promotions: [], products: [] }
    return res.json()
  } catch {
    return { promotions: [], products: [] }
  }
}

export async function checkExpiredPromotions(): Promise<void> {
  try {
    await fetch(`${API}/promotions/check-expired`, { method: "POST", cache: "no-store" })
  } catch { }
}

export async function getPromoCategories() {
    const API = process.env.API_URL
    try {
        const res = await fetch(`${API}/categories`, { cache: "no-store" })
        if (!res.ok) return []
        return res.json()
    } catch { return [] }
}