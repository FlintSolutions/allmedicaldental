import type { MetadataRoute } from "next"

const BASE_URL = process.env.FRONTEND_URL!

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/boutique",
          "/boutique/",
          "/product-category/",
          "/promotions",
          "/ventes-flash",
          "/blog",
          "/blog/",
          "/contact",
          "/connexion",
          "/inscription",
          "/legals/",
        ],
        disallow: [
          "/panier",
          "/checkout",
          "/mesdevis",
          "/compte",
          "/compte/",
          "/non-verifie",
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}