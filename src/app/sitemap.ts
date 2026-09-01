import type { MetadataRoute } from "next"

const BASE_URL = process.env.FRONTEND_URL!
const API = process.env.API_URL!

async function getProductSlugs(): Promise<string[]> {
  try {
    const res = await fetch(`${API}/products?status=ACTIVE&limit=10000`, {
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = await res.json()
    const products: { slug: string }[] = data.products ?? []
    return products.map((p) => p.slug)
  } catch {
    return []
  }
}

async function getCategorySlugs(): Promise<string[]> {
  try {
    const res = await fetch(`${API}/categories?withChildren=true`, {
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = await res.json()
    const categories: { slug: string; children?: { slug: string }[] }[] = data.categories ?? data ?? []
    const slugs: string[] = []
    for (const cat of categories) {
      slugs.push(cat.slug)
      if (cat.children) {
        for (const child of cat.children) slugs.push(child.slug)
      }
    }
    return slugs
  } catch {
    return []
  }
}

async function getBlogSlugs(): Promise<string[]> {
  try {
    const res = await fetch(`${API}/blog?status=LIVE&limit=10000`, {
      next: { revalidate: 3600 },
    })
    if (!res.ok) return []
    const data = await res.json()
    const posts: { slug: string }[] = data.posts ?? []
    return posts.map((p) => p.slug)
  } catch {
    return []
  }
}

async function getLegalSlugs(): Promise<string[]> {
  try {
    const res = await fetch(`${API}/legals`, {
      next: { revalidate: 86400 },
    })
    if (!res.ok) return []
    const data = await res.json()
    const legals: { slug: string }[] = data.legals ?? data ?? []
    return legals.map((l) => l.slug)
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productSlugs, categorySlugs, blogSlugs, legalSlugs] = await Promise.all([
    getProductSlugs(),
    getCategorySlugs(),
    getBlogSlugs(),
    getLegalSlugs(),
  ])

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/boutique`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/promotions`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/ventes-flash`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/connexion`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${BASE_URL}/inscription`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ]

  const productRoutes: MetadataRoute.Sitemap = productSlugs.map((slug) => ({
    url: `${BASE_URL}/boutique/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }))

  const categoryRoutes: MetadataRoute.Sitemap = categorySlugs.map((slug) => ({
    url: `${BASE_URL}/product-category/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }))

  const blogRoutes: MetadataRoute.Sitemap = blogSlugs.map((slug) => ({
    url: `${BASE_URL}/blog/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.6,
  }))

  const legalRoutes: MetadataRoute.Sitemap = legalSlugs.map((slug) => ({
    url: `${BASE_URL}/legals/${slug}`,
    lastModified: new Date(),
    changeFrequency: "yearly",
    priority: 0.3,
  }))

  return [
    ...staticRoutes,
    ...productRoutes,
    ...categoryRoutes,
    ...blogRoutes,
    ...legalRoutes,
  ]
}