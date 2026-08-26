"use server"

const API = process.env.API_URL

export type BlogPost = {
  id: number
  title: string
  slug: string
  cover: string | null
  content: string
  excerpt: string | null
  tags: string | null
  seoTitle: string | null
  seoDesc: string | null
  seoKeywords: string | null
  readTime: number
  status: "LIVE" | "DRAFT"
  createdAt: string
  updatedAt: string
}



export type BlogResponse = {
  posts: BlogPost[]
  total: number
  page: number
  totalPages: number
}

export async function getBlogPosts(params?: {
  page?: number
  limit?: number
  search?: string
}): Promise<BlogResponse> {
  try {
    const q = new URLSearchParams()
    q.set("status", "LIVE")
    q.set("page", String(params?.page ?? 1))
    q.set("limit", String(params?.limit ?? 9))
    if (params?.search) q.set("search", params.search)
    const res = await fetch(`${API}/blog?${q}`, { next: { revalidate: 60 } })
    if (!res.ok) return { posts: [], total: 0, page: 1, totalPages: 0 }
    return res.json()
  } catch {
    return { posts: [], total: 0, page: 1, totalPages: 0 }
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(`${API}/blog/slug/${slug}`, { next: { revalidate: 60 } })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

