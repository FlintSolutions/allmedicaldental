"use server"
const API = process.env.API_URL

export type HeroProduct = {
  id: number
  title: string
  slug: string
  images: { id: number; url: string; isPrimary: boolean; order: number }[]
  variants: { id: number; priceParticulier: number; discountParticulier: number | null }[]
  category: { id: number; name: string; slug: string }
}

export type HeroSlide = {
  id: number
  order: number
  header: string
  description: string | null
  image: string
  mobileImage: string | null
  buttonLabel: string | null
  buttonHref: string | null
  buttonColor: string | null
  buttonLabelColor: string | null
  isActive: boolean
  products: { id: number; productId: number; order: number; product: HeroProduct }[]
}

export type HomeCategory = {
  id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  order: number
  isActive: boolean
  children: HomeCategory[]
}

export type Section3Product = {
  id: number
  title: string
  slug: string
  description: string | null
  status: string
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
    pricingTiers: { id: number; minQty: number; maxQty: number | null; pricePro: number; discountPro: number | null }[]
  }[]
  reviews: { id: number; rating: number }[]
}

export type Section3Data = {
  id: number
  header: string
  description: string | null
  image: string | null
  buttonHref: string | null
  product1: Section3Product | null
  product2: Section3Product | null
  featuredProducts: { id: number; productId: number; order: number; product: Section3Product }[]
}

export type Section4Data = {
  category: { id: number; name: string; slug: string } | null
  products: Section3Product[]
}

export type Section5Data = {
  id: number
  image: string | null
  products: { id: number; productId: number; order: number; product: Section3Product }[]
}

export type Section6Data = {
  category: { id: number; name: string; slug: string } | null
  products: Section3Product[]
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  try {
    const res = await fetch(`${API}/homepage/hero/public`, { cache: "no-store" })
    if (!res.ok) return []
    return res.json()
  } catch { return [] }
}

export async function getHomeCategories(): Promise<HomeCategory[]> {
  try {
    const res = await fetch(`${API}/categories`, { next: { revalidate: 300 } })
    if (!res.ok) return []
    const raw = await res.json()
    return Array.isArray(raw) ? raw : raw.categories ?? []
  } catch { return [] }
}

export async function getSection3(): Promise<Section3Data | null> {
  try {
    const res = await fetch(`${API}/homepage/section3`, { cache: "no-store" })
    if (!res.ok) return null
    return res.json()
  } catch { return null }
}

export async function getSection4(): Promise<Section4Data | null> {
  try {
    const res = await fetch(`${API}/homepage/section4`, { cache: "no-store" })
    if (!res.ok) return null
    return res.json()
  } catch { return null }
}

export async function getSection5(): Promise<Section5Data | null> {
  try {
    const res = await fetch(`${API}/homepage/section5`, { cache: "no-store" })
    if (!res.ok) return null
    return res.json()
  } catch { return null }
}

export async function getSection6(): Promise<Section6Data | null> {
  try {
    const res = await fetch(`${API}/homepage/section6`, { cache: "no-store" })
    if (!res.ok) return null
    return res.json()
  } catch { return null }
}

export async function getRandomProducts(): Promise<Section3Product[]> {
  try {
    const res = await fetch(`${API}/products/random?limit=8`, { cache: "no-store" })
    if (!res.ok) return []
    return res.json()
  } catch { return [] }
}


export type Section8Image = { id: number; url: string; order: number }

export async function getSection8(): Promise<Section8Image[]> {
  try {
    const res = await fetch(`${API}/homepage/section8`, { next: { revalidate: 300 } })
    if (!res.ok) return []
    return res.json()
  } catch { return [] }
}


export type Section7Data = {
  id: number
  image: string | null
  mobileImage: string | null
  title1: string | null
  title2: string | null
  type: string | null
  isLive: boolean
  expiresAt: string | null
}
export async function getSection7(): Promise<Section7Data | null> {
  try {
    const res = await fetch(`${API}/homepage/section7`, { cache: "no-store" })
    if (!res.ok) return null
    const data = await res.json()
    if (!data || !data.isLive) return null
    return data
  } catch { return null }
}