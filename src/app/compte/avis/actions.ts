"use server"

import { cookies } from "next/headers"

const API = process.env.API_URL

async function getToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get("user_access_token")?.value ?? null
}

export type EligibleProduct = {
  productId: number
  orderId: number
  title: string
  imageUrl: string | null
  orderCode: string
}

export type Review = {
  id: number
  productId: number
  orderId: number
  rating: number
  message: string
  createdAt: string
  product: {
    id: number
    title: string
    slug: string
    images: { url: string; isPrimary: boolean }[]
  }
}

export type ReviewResult = {
  success: boolean
  error?: string
  ts: number
}

export async function getEligibleProductsAction(): Promise<EligibleProduct[]> {
  const token = await getToken()
  if (!token) return []
  try {
    const res = await fetch(`${API}/reviews/eligible`, {
      headers: { Cookie: `user_access_token=${token}` },
      cache: "no-store",
    })
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

export async function getMyReviewsAction(): Promise<Review[]> {
  const token = await getToken()
  if (!token) return []
  try {
    const res = await fetch(`${API}/reviews/my`, {
      headers: { Cookie: `user_access_token=${token}` },
      cache: "no-store",
    })
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

export async function submitReviewAction(data: {
  productId: number
  orderId: number
  rating: number
  message: string
}): Promise<ReviewResult> {
  const token = await getToken()
  if (!token) return { success: false, error: "Non autorisé", ts: Date.now() }
  try {
    const res = await fetch(`${API}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `user_access_token=${token}` },
      body: JSON.stringify(data),
    })
    const result = await res.json()
    if (!res.ok) return { success: false, error: result.message || "Erreur", ts: Date.now() }
    return { success: true, ts: Date.now() }
  } catch {
    return { success: false, error: "Impossible de joindre le serveur", ts: Date.now() }
  }
}