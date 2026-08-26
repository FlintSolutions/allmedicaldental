"use server"

const API = process.env.API_URL

export type LegalPage = {
  id: number
  title: string
  slug: string
  content: string
  createdAt: string
  updatedAt: string
}

export type LegalPageMeta = {
  id: number
  title: string
  slug: string
}

export async function getLegalPage(slug: string): Promise<LegalPage | null> {
  try {
    const res = await fetch(`${API}/legal/${slug}`, { next: { revalidate: 3600 } })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export async function getAllLegalPages(): Promise<LegalPageMeta[]> {
  try {
    const res = await fetch(`${API}/legal`, { next: { revalidate: 3600 } })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}