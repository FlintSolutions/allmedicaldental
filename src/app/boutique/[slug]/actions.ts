"use server"

const API = process.env.API_URL

export type PricingTier = {
  id: number
  minQty: number
  maxQty: number | null
  pricePro: number
  discountPro: number | null
}

export type Variant = {
  id: number
  label: string
  priceParticulier: number
  discountParticulier: number | null
  moqParticulier: number
  moqPro: number
  stock: number
  isActive: boolean
  pricingTiers: PricingTier[]
}

export type ProductImage = {
  id: number
  url: string
  isPrimary: boolean
  order: number
}

export type Category = {
  id: number
  name: string
  slug: string
}

export type ReviewUser = {
  profile: { firstName: string; lastName: string } | null
}

export type Review = {
  id: number
  userId: number
  rating: number
  message: string
  createdAt: string
  user: ReviewUser
}

export type Product = {
  id: number
  title: string
  slug: string
  description: string | null
  status: string
  categoryId: number
  category: Category
  characteristics: Record<string, string> | null
  ficheTechnique: string | null
  images: ProductImage[]
  variants: Variant[]
  reviews: Review[]
}

export async function getProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API}/products/${slug}`, { cache: "no-store" })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export async function getRelatedProducts(categoryId: number, excludeSlug: string): Promise<Product[]> {
  try {
    const res = await fetch(
      `${API}/products?categoryId=${categoryId}&status=ACTIVE&limit=12`,
      { cache: "no-store" }
    )
    if (!res.ok) return []
    const data = await res.json()
    const products: Product[] = data.products ?? data ?? []
    return products.filter((p) => p.slug !== excludeSlug)
  } catch {
    return []
  }
}


export async function getWhatsapp(): Promise<string> {
  try {
    const res = await fetch(`${API}/settings`, { cache: "no-store" })
    if (!res.ok) return ""
    const data = await res.json()
    return data.whatsapp ?? ""
  } catch { return "" }
}
