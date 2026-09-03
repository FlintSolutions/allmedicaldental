import { Suspense } from "react"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { getLivePromotions, checkExpiredPromotions } from "./actions"
import PromotionsContent from "./PromotionsContent"

const BASE_URL = process.env.FRONTEND_URL!

export const metadata: Metadata = {
  title: "Promotions | Offres Spéciales sur le Matériel Dentaire",
  description: "Découvrez toutes nos promotions et offres spéciales sur le matériel dentaire au Maroc. Réductions sur les équipements, consommables et instruments dentaires pour professionnels.",
  keywords: [
    "promotions dentaire",
    "offres spéciales matériel dentaire",
    "réductions dentaire maroc",
    "soldes équipement dentaire",
    "prix réduit consommables dentaires",
    "All Medical promotions",
  ],
  alternates: { canonical: "/promotions" },
  openGraph: {
    title: "Promotions | All Medical",
    description: "Offres spéciales sur le matériel dentaire au Maroc. Réductions sur les équipements et consommables dentaires pour professionnels.",
    type: "website",
    url: `${BASE_URL}/promotions`,
    siteName: "All Medical",
    locale: "fr_MA",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Promotions | All Medical",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Promotions | All Medical",
    description: "Offres spéciales sur le matériel dentaire au Maroc.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

export default async function PromotionsPage() {
  await checkExpiredPromotions()
  const data = await getLivePromotions()
  if (!data.promotions || data.promotions.length === 0) {
    redirect("/boutique")
  }
  return (
    <Suspense>
      <PromotionsContent initialData={data} initialCategoryId={null} />
    </Suspense>
  )
}