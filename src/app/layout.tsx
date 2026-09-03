import type { Metadata } from "next"
import Script from "next/script"
import "./globals.css"
import NavbarWrapper from "@/components/navbar"
import { AuthProvider } from "@/context/AuthContext"
import { CartProvider } from "@/context/CartContext"
import { WishlistProvider } from "@/context/WishlistContext"
import Footer from "./footer"
import { getFooterSettings } from "./footer.actions"
import AddToCartToast from "@/components/toast/AddToCart"
import { getShippingThreshold } from "@/app/checkout/actions"
import RouteLoader from "@/components/RouteLoader"

const BASE_URL = process.env.FRONTEND_URL!

export const metadata: Metadata = {
  title: {
    default: "All Medical | Matériel & Consommables Dentaires au Maroc",
    template: "%s | All Medical",
  },
  description: "All Medical est votre fournisseur de référence en matériel dentaire au Maroc. Découvrez notre large gamme de consommables, équipements et instruments dentaires pour professionnels et cabinets.",
  keywords: [
    "matériel dentaire",
    "consommables dentaires",
    "équipement dentaire maroc",
    "fournitures dentaires",
    "instruments dentaires",
    "dentiste maroc",
    "All Medical",
    "fauteuil dentaire",
    "implants dentaires",
    "produits dentaires",
  ],
  authors: [{ name: "All Medical", url: BASE_URL }],
  creator: "All Medical",
  publisher: "All Medical",
  metadataBase: new URL(BASE_URL),
  alternates: {
    canonical: "/",
    languages: {
      "fr-MA": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_MA",
    url: BASE_URL,
    siteName: "All Medical",
    title: "All Medical | Matériel & Consommables Dentaires au Maroc",
    description: "Votre fournisseur de référence en matériel dentaire au Maroc. Équipements, consommables et instruments dentaires pour professionnels.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "All Medical | Matériel Dentaire au Maroc",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Medical | Matériel & Consommables Dentaires au Maroc",
    description: "Votre fournisseur de référence en matériel dentaire au Maroc.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "e-commerce",
  classification: "Dental Equipment & Supplies",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  verification: {
    google: "",
  },
  other: {
    "geo.region": "MA",
    "geo.country": "Morocco",
    "language": "French",
    "revisit-after": "7 days",
    "rating": "general",
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, shippingThreshold] = await Promise.all([
    getFooterSettings(),
    getShippingThreshold(),
  ])
  const pixelId = settings.metaPixel ?? null

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "MedicalOrganization",
    "name": "All Medical",
    "url": BASE_URL,
    "logo": `${BASE_URL}/favicon.png`,
    "image": `${BASE_URL}/og-image.png`,
    "description": "Fournisseur de matériel et consommables dentaires au Maroc pour professionnels de santé dentaire.",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "MA",
      "addressRegion": "Maroc",
    },
    "sameAs": [],
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "09:00",
      "closes": "18:00",
    },
    "priceRange": "$$",
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "All Medical",
    "url": BASE_URL,
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${BASE_URL}/boutique?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }

  return (
    <html lang="fr">
      <head suppressHydrationWarning>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
        <style suppressHydrationWarning dangerouslySetInnerHTML={{
          __html: `
        #page-loader {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          background: #ffffff;
          z-index: 99999999;
          pointer-events: none;
          animation: loaderFadeOut 0.5s ease-out 1s forwards;
        }
        @keyframes loaderFadeOut {
          from { opacity: 1; }
          to { opacity: 0; visibility: hidden; }
        }
      `
        }} />
      </head>
      <body className="min-h-screen" style={{ backgroundColor: "#ffffff" }} suppressHydrationWarning>
        <Script
          id="schema-organization"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <Script
          id="schema-website"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        {pixelId && (
          <>
            <Script
              id="fb-pixel"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                    !function(f,b,e,v,n,t,s)
                    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                    n.queue=[];t=b.createElement(e);t.async=!0;
                    t.src=v;s=b.getElementsByTagName(e)[0];
                    s.parentNode.insertBefore(t,s)}(window, document,'script',
                    'https://connect.facebook.net/en_US/fbevents.js');
                    fbq('init', '${pixelId}');
                    fbq('track', 'PageView');
                  `,
              }}
            />
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
                alt=""
              />
            </noscript>
          </>
        )}
        <div id="page-loader" />
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <RouteLoader />
              <NavbarWrapper shippingThreshold={shippingThreshold} />
              <AddToCartToast />
              {children}
              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}