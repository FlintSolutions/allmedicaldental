"use server"

const API = process.env.API_URL

export type Variant = {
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
  children?: Category[]
}

export type ReviewSummary = {
  id: number
  rating: number
}

export type Product = {
  id: number
  title: string
  slug: string
  description: string | null
  status: string
  categoryId: number
  category: Category
  images: ProductImage[]
  variants: Variant[]
  reviews: ReviewSummary[]
}

export type ProductsResponse = {
  products: Product[]
  total: number
  page: number
  limit: number
}

export async function getProducts(params: {
  categoryId?: number
  search?: string
  page?: number
  limit?: number
  sort?: string
}): Promise<ProductsResponse> {
  const query = new URLSearchParams()
  if (params.categoryId) query.set("categoryId", String(params.categoryId))
  if (params.search) query.set("search", params.search)
  query.set("page", String(params.page ?? 1))
  query.set("limit", String(params.limit ?? 20))
  query.set("status", "ACTIVE")

  try {
    const res = await fetch(`${API}/products?${query.toString()}`, {
      cache: "no-store",
    })
    if (!res.ok) return { products: [], total: 0, page: 1, limit: 20 }
    const data: ProductsResponse = await res.json()

    const sorted = [...data.products]
    if (params.sort === "price_asc") {
      sorted.sort((a, b) => (a.variants[0]?.priceParticulier ?? 0) - (b.variants[0]?.priceParticulier ?? 0))
    } else if (params.sort === "price_desc") {
      sorted.sort((a, b) => (b.variants[0]?.priceParticulier ?? 0) - (a.variants[0]?.priceParticulier ?? 0))
    } else if (params.sort === "name_asc") {
      sorted.sort((a, b) => a.title.localeCompare(b.title))
    }

    return { ...data, products: sorted }
  } catch {
    return { products: [], total: 0, page: 1, limit: 20 }
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API}/categories`, { cache: "no-store" })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}