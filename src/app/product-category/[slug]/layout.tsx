/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next"
import { getCategories } from "@/app/boutique/actions"

function findCategoryBySlug(cats: any[], slug: string): any {
  for (const cat of cats) {
    if (cat.slug === slug) return cat
    if (cat.children) {
      const found = findCategoryBySlug(cat.children, slug)
      if (found) return found
    }
  }
  return null
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const categories = await getCategories()
  const category = findCategoryBySlug(categories, slug)
  const name = category?.name ?? slug

  return {
    title: `${name} | AllMedical`,
    description: `Découvrez notre sélection de ${name.toLowerCase()} pour professionnels de santé dentaire au Maroc.`,
    keywords: [
      name.toLowerCase(),
      "materiel dentaire maroc",
      "allmedical",
      "equipement dentaire",
      "consommables dentaires",
    ],
    openGraph: {
      title: `${name} | AllMedical`,
      description: `Découvrez notre sélection de ${name.toLowerCase()} pour professionnels de santé dentaire au Maroc.`,
      type: "website",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | AllMedical`,
      description: `Découvrez notre sélection de ${name.toLowerCase()} au Maroc.`,
      images: ["/og-image.png"],
    },
    alternates: {
      canonical: `/product-category/${slug}`,
    },
  }
}

export default function ProductCategoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}