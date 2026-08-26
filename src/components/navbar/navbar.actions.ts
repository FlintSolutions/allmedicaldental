"use server"

import { cookies } from "next/headers"

const API = process.env.API_URL

export type NavUser = {
  id: number
  email: string
  profile: {
    firstName: string
    lastName: string
    accountType: string
  } | null
}

export type NavCategory = {
  id: number
  name: string
  slug: string
  image?: string
  children: {
    id: number
    name: string
    slug: string
    image?: string
  }[]
}

export async function getNavUser(): Promise<NavUser | null> {
  try {
    const cookieStore = await cookies()
    const cookieHeader = cookieStore.toString()
    if (!cookieHeader) return null

    const res = await fetch(`${API}/client/auth/me`, {
      headers: { Cookie: cookieHeader },
      cache: "no-store",
    })

    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

export async function getNavCategories(): Promise<NavCategory[]> {
  try {
    const res = await fetch(`${API}/categories?withChildren=true`, {
      next: { revalidate: 300 },
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.categories ?? data ?? []
  } catch {
    return []
  }
}

export async function isFlashVenteActive(): Promise<boolean> {
  try {
    const res = await fetch(`${API}/flash/public`, { cache: "no-store" })
    if (!res.ok) return false
    const data = await res.json()
    return data.status === "ACTIVE" && (data.items ?? []).length > 0
  } catch {
    return false
  }
}

export async function hasLivePromotion(): Promise<boolean> {
  try {
    const res = await fetch(`${API}/promotions/live`, { cache: "no-store" })
    if (!res.ok) return false
    const data = await res.json()
    return (data.promotions ?? []).length > 0
  } catch {
    return false
  }
}

export async function logoutAction() {
  try {
    const cookieStore = await cookies()
    const cookieHeader = cookieStore.toString()
    await fetch(`${API}/client/auth/logout`, {
      method: "POST",
      headers: { Cookie: cookieHeader },
    })
    cookieStore.delete("user_access_token")
    cookieStore.delete("user_pro_validated")
  } catch {
    const cookieStore = await cookies()
    cookieStore.delete("user_access_token")
    cookieStore.delete("user_pro_validated")
  }
}