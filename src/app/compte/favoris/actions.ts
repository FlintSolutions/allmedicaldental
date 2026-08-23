"use server"

import { cookies } from "next/headers"

const API = process.env.API_URL

async function getToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get("user_access_token")?.value ?? null
}

export type WishlistProduct = {
  id: number
  title: string
  slug: string
  status: string
  images: { url: string; isPrimary: boolean }[]
  variants: {
    priceParticulier: number
    discountParticulier: number | null
    stock: number
    isActive: boolean
  }[]
  reviews: { id: number; rating: number }[]
  category: { name: string }
}

export type WishlistItem = {
  id: number
  productId: number
  product: WishlistProduct
}

export async function getWishlistAction(): Promise<WishlistItem[]> {
  const token = await getToken()
  if (!token) return []
  try {
    const res = await fetch(`${API}/client/wishlist`, {
      headers: { Cookie: `user_access_token=${token}` },
      cache: "no-store",
    })
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

export async function getWishlistIdsAction(): Promise<number[]> {
  const token = await getToken()
  if (!token) return []
  try {
    const res = await fetch(`${API}/client/wishlist/ids`, {
      headers: { Cookie: `user_access_token=${token}` },
      cache: "no-store",
    })
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}