/* eslint-disable @typescript-eslint/no-explicit-any */
"use server"

import { cookies } from "next/headers"

const API = process.env.API_URL

export type DevisSnapshot = {
  variantId: number
  qty: number
}

export type Devis = {
  id: number
  code: string
  userId: number
  items: DevisSnapshot[]
  expiresAt: string
  createdAt: string
  updatedAt: string
}

async function getAuthHeaders() {
  const cookieStore = await cookies()
  const token = cookieStore.get("user_access_token")?.value
  return {
    "Content-Type": "application/json",
    Cookie: token ? `user_access_token=${token}` : "",
  }
}

export async function createDevis(
  items: DevisSnapshot[]
): Promise<{ success: boolean; devis?: Devis; error?: string }> {
  try {
    const headers = await getAuthHeaders()
    const res = await fetch(`${API}/devis`, {
      method: "POST",
      headers,
      body: JSON.stringify({ items }),
      cache: "no-store",
    })
    if (!res.ok) {
      const data = await res.json()
      return { success: false, error: data.message ?? "Erreur serveur" }
    }
    const devis = await res.json()
    return { success: true, devis }
  } catch {
    return { success: false, error: "Erreur réseau" }
  }
}

export async function getMyDevis(): Promise<{ success: boolean; devisList?: Devis[]; error?: string }> {
  try {
    const headers = await getAuthHeaders()
    const res = await fetch(`${API}/devis`, {
      headers,
      cache: "no-store",
    })
    if (!res.ok) {
      const data = await res.json()
      return { success: false, error: data.message ?? "Erreur serveur" }
    }
    const devisList = await res.json()
    return { success: true, devisList }
  } catch {
    return { success: false, error: "Erreur réseau" }
  }
}

export async function deleteDevis(
  id: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const headers = await getAuthHeaders()
    const res = await fetch(`${API}/devis/${id}`, {
      method: "DELETE",
      headers,
      cache: "no-store",
    })
    if (!res.ok) {
      const data = await res.json()
      return { success: false, error: data.message ?? "Erreur serveur" }
    }
    return { success: true }
  } catch {
    return { success: false, error: "Erreur réseau" }
  }
}

export async function resolveDevisItems(items: DevisSnapshot[]): Promise<{
  variantId: number
  productId: number
  slug: string
  title: string
  variantLabel: string
  imageUrl: string | null
  qty: number
  stock: number
  unitPrice: number
  lineTotal: number
  originalUnitPrice: number
  discountPro: number | null
  priceParticulier: number
  discountParticulier: number | null
  moqParticulier: number
  moqPro: number
  pricingTiers: { minQty: number; maxQty: number | null; pricePro: number; discountPro: number | null }[]
}[]> {
  const results: {
    variantId: number
    productId: number
    slug: string
    title: string
    variantLabel: string
    imageUrl: string | null
    qty: number
    stock: number
    unitPrice: number
    lineTotal: number
    originalUnitPrice: number
    discountPro: number | null
    priceParticulier: number
    discountParticulier: number | null
    moqParticulier: number
    moqPro: number
    pricingTiers: { minQty: number; maxQty: number | null; pricePro: number; discountPro: number | null }[]
  }[] = []

  for (const item of items) {
    try {
      const res = await fetch(`${API}/products/by-variant/${item.variantId}`, {
        cache: "no-store",
      })
      if (!res.ok) continue

      const data = await res.json()
      const product = data.product
      const variant = data.variant

      const primaryImage = product.images?.find((i: { isPrimary: boolean }) => i.isPrimary) ?? product.images?.[0]

      const tiers = variant.pricingTiers ?? []
      const sorted = [...tiers].sort((a: { minQty: number }, b: { minQty: number }) => a.minQty - b.minQty)

      const stockBelowMoqPro = variant.stock > 0 && variant.stock < (variant.moqPro ?? 1)

      let discountPro: number | null = null
      let unitPrice: number = 0
      let basePricePro: number = 0

      if (stockBelowMoqPro || sorted.length === 0) {
        const disc = variant.discountParticulier ?? null
        basePricePro = variant.priceParticulier
        discountPro = null
        unitPrice = disc ? basePricePro * (1 - disc / 100) : basePricePro
      } else {
        let activeTier: any = null
        for (const tier of sorted) {
          if (item.qty >= tier.minQty) activeTier = tier
        }
        const tierToUse = activeTier ?? sorted[0]
        discountPro = tierToUse.discountPro ?? null
        basePricePro = tierToUse.pricePro
        unitPrice = discountPro ? basePricePro * (1 - discountPro / 100) : basePricePro
      }

      results.push({
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        title: product.title,
        variantLabel: variant.label,
        imageUrl: primaryImage?.url ?? null,
        qty: item.qty,
        stock: variant.stock,
        unitPrice,
        lineTotal: unitPrice * item.qty,
        originalUnitPrice: basePricePro,
        discountPro,
        priceParticulier: variant.priceParticulier,
        discountParticulier: variant.discountParticulier ?? null,
        moqParticulier: variant.moqParticulier ?? 1,
        moqPro: variant.moqPro ?? 1,
        pricingTiers: tiers.map((t: { minQty: number; maxQty: number | null; pricePro: number; discountPro: number | null }) => ({
          minQty: t.minQty,
          maxQty: t.maxQty ?? null,
          pricePro: t.pricePro,
          discountPro: t.discountPro ?? null,
        })),
      })
    } catch {
      continue
    }
  }

  return results
}