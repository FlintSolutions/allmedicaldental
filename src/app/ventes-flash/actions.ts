"use server"
const API = process.env.API_URL

export type FlashProduct = {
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

export type FlashItem = {
  id: number
  productId: number
  addedAt: string
  product: FlashProduct
}

export type FlashResponse = {
  status: "ACTIVE" | "DRAFT"
  expiresAt: string | null
  items: FlashItem[]
}

export async function getFlashVente(): Promise<FlashResponse> {
  try {
    const res = await fetch(`${API}/flash/public`, { cache: "no-store" })
    if (!res.ok) return { status: "DRAFT", expiresAt: null, items: [] }
    return res.json()
  } catch {
    return { status: "DRAFT", expiresAt: null, items: [] }
  }
}

export async function getFlashCategories() {
    const API = process.env.API_URL
    try {
        const res = await fetch(`${API}/categories`, { cache: "no-store" })
        if (!res.ok) return []
        return res.json()
    } catch { return [] }
}