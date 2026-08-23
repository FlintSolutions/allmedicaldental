import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Boutique",
  description: "Parcourez notre catalogue complet de materiel dentaire, consommables et instruments pour professionnels de sante dentaire au Maroc.",
  keywords: [
    "boutique dentaire",
    "materiel dentaire maroc",
    "consommables dentaires",
    "instruments dentaires",
    "equipement cabinet dentaire",
    "achat materiel dentaire",
    "allmedical boutique",
  ],
  openGraph: {
    title: "Boutique AllMedical",
    description: "Parcourez notre catalogue complet de materiel dentaire, consommables et instruments pour professionnels.",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AllMedical Boutique",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Boutique AllMedical",
    description: "Parcourez notre catalogue complet de materiel dentaire au Maroc.",
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: "/boutique",
  },
}

export default function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}