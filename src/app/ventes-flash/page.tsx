import { Suspense } from "react"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { getFlashVente } from "./actions"
import FlashVenteContent from "./FlashVenteContent"

const BASE_URL = process.env.FRONTEND_URL!

export const metadata: Metadata = {
  title: "Ventes Flash | Offres Limitées sur le Matériel Dentaire",
  description: "Profitez de nos ventes flash sur le matériel dentaire au Maroc. Offres à durée limitée sur les équipements, consommables et instruments dentaires. Ne manquez pas ces prix exceptionnels.",
  keywords: [
    "ventes flash dentaire",
    "offres limitées dentaire",
    "promotions matériel dentaire",
    "prix réduit dentaire maroc",
    "soldes dentaire",
    "All Medical ventes flash",
  ],
  alternates: { canonical: "/ventes-flash" },
  openGraph: {
    title: "Ventes Flash | All Medical",
    description: "Offres à durée limitée sur le matériel dentaire au Maroc. Prix exceptionnels sur les équipements et consommables dentaires.",
    type: "website",
    url: `${BASE_URL}/ventes-flash`,
    siteName: "All Medical",
    locale: "fr_MA",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Ventes Flash | All Medical",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ventes Flash | All Medical",
    description: "Offres à durée limitée sur le matériel dentaire au Maroc.",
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


export default async function FlashVentePage() {
  const data = await getFlashVente()
  if (data.status !== "ACTIVE" || data.items.length === 0) {
    redirect("/boutique")
  }
  return (
    <Suspense>
      <FlashVenteContent initialItems={data.items} expiresAt={data.expiresAt ?? null} initialCategoryId={null} />
    </Suspense>
  )
}