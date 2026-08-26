"use server"

const API = process.env.API_URL

export type FooterLegalPage = {
  id: number
  title: string
  slug: string
}

export type FooterUser = {
  id: number
  email: string
  profile: {
    firstName: string
    lastName: string
    accountType: string
  } | null
}

export type FooterSettings = {
  whatsapp?: string | null
  instagram?: string | null
  facebook?: string | null
  x?: string | null
  tiktok?: string | null
  email?: string | null
  metaPixel?: string | null
}

export async function getFooterLegalPages(): Promise<FooterLegalPage[]> {
  try {
    const res = await fetch(`${API}/legal`, { next: { revalidate: 300 } })
    if (!res.ok) return []
    return res.json()
  } catch { return [] }
}

export async function getFooterUser(): Promise<FooterUser | null> {
  try {
    const { cookies } = await import("next/headers")
    const cookieStore = await cookies()
    const cookieHeader = cookieStore.toString()
    if (!cookieHeader) return null
    const res = await fetch(`${API}/client/auth/me`, {
      headers: { Cookie: cookieHeader },
      cache: "no-store",
    })
    if (!res.ok) return null
    return res.json()
  } catch { return null }
}

export async function getFooterPromo(): Promise<{ showPromo: boolean; showFlash: boolean }> {
  try {
    const [flashRes, promoRes] = await Promise.all([
      fetch(`${API}/flash/public`, { cache: "no-store" }),
      fetch(`${API}/promotions/live`, { cache: "no-store" }),
    ])
    const flashData = flashRes.ok ? await flashRes.json() : null
    const promoData = promoRes.ok ? await promoRes.json() : null
    return {
      showFlash: flashData?.status === "ACTIVE" && (flashData?.items ?? []).length > 0,
      showPromo: (promoData?.promotions ?? []).length > 0,
    }
  } catch { return { showFlash: false, showPromo: false } }
}

export async function getFooterSettings(): Promise<FooterSettings> {
  try {
    const res = await fetch(`${API}/settings`, { next: { revalidate: 300 } })
    if (!res.ok) return {}
    return res.json()
  } catch { return {} }
}