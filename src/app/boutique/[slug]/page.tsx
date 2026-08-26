/* eslint-disable @typescript-eslint/no-unused-vars */
import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getProduct, getWhatsapp } from "./actions"
import ProductPageClient from "./ProductPageClient"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) return {}

  const primaryImage = product.images.find(i => i.isPrimary) ?? product.images[0]
  const firstVariant = product.variants[0]
  const price = firstVariant?.priceParticulier
  const discount = firstVariant?.discountParticulier
  const finalPrice = discount ? Math.round(price * (1 - discount / 100)) : Math.round(price)
  const description = product.description
    ? product.description.slice(0, 160)
    : `${product.title} disponible chez AllMedical. Materiel dentaire de qualite au Maroc.`

  return {
    title: product.title,
    description,
    keywords: [
      product.title,
      product.category.name,
      "materiel dentaire maroc",
      "allmedical",
      "equipement dentaire",
    ],
    openGraph: {
      title: product.title,
      description,
      type: "website",
      images: primaryImage
        ? [{ url: `${IMG_BASE}${primaryImage.url}`, width: 800, height: 800, alt: product.title }]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description,
      images: primaryImage ? [`${IMG_BASE}${primaryImage.url}`] : [],
    },
    alternates: {
      canonical: `/boutique/${product.slug}`,
    },
  }
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [product, whatsapp] = await Promise.all([getProduct(slug), getWhatsapp()])
  if (!product) notFound()

  const primaryImage = product.images.find(i => i.isPrimary) ?? product.images[0]
  const firstVariant = product.variants[0]
  const price = firstVariant?.priceParticulier ?? 0
  const discount = firstVariant?.discountParticulier
  const finalPrice = discount ? Math.round(price * (1 - discount / 100)) : Math.round(price)
  const avgRating = product.reviews.length > 0
    ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
    : 0
  const characteristics = product.characteristics ? Object.entries(product.characteristics) : []

  return (
    <>
      <div className="sr-only" aria-hidden="false">
        <h1>{product.title}</h1>
        <h2>Categorie : {product.category.name}</h2>
        {product.description && <p>{product.description}</p>}
        <p>Prix : {finalPrice} MAD</p>
        {discount && <p>Remise : -{Math.round(discount)}%</p>}
        {firstVariant && <p>Disponibilite : {firstVariant.stock > 0 ? "En stock" : "Rupture de stock"}</p>}
        {product.reviews.length > 0 && (
          <>
            <p>Note moyenne : {Math.round(avgRating * 10) / 10} sur 5</p>
            <p>Nombre d&apos;avis : {product.reviews.length}</p>
          </>
        )}
        {characteristics.length > 0 && (
          <>
            <h2>Caracteristiques</h2>
            <ul>
              {characteristics.map(([key, value]) => (
                <li key={key}>{key} : {value}</li>
              ))}
            </ul>
          </>
        )}
        {product.variants.length > 1 && (
          <>
            <h2>Variantes disponibles</h2>
            <ul>
              {product.variants.filter(v => v.isActive).map(v => (
                <li key={v.id}>{v.label} - {Math.round(v.priceParticulier)} MAD</li>
              ))}
            </ul>
          </>
        )}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            "name": product.title,
            "description": product.description ?? undefined,
            "image": primaryImage ? `${IMG_BASE}${primaryImage.url}` : undefined,
            "sku": String(product.id),
            "brand": {
              "@type": "Brand",
              "name": "AllMedical",
            },
            "category": product.category.name,
            "offers": {
              "@type": "Offer",
              "priceCurrency": "MAD",
              "price": finalPrice,
              "availability": firstVariant?.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
              "url": `${process.env.FRONTEND_URL}/boutique/${product.slug}`,
            },
            ...(product.reviews.length > 0 && {
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": Math.round(avgRating * 10) / 10,
                "reviewCount": product.reviews.length,
                "bestRating": 5,
                "worstRating": 1,
              },
              "review": product.reviews.slice(0, 5).map(r => ({
                "@type": "Review",
                "reviewRating": {
                  "@type": "Rating",
                  "ratingValue": r.rating,
                },
                "author": {
                  "@type": "Person",
                  "name": r.user.profile
                    ? `${r.user.profile.firstName} ${r.user.profile.lastName}`
                    : "Client",
                },
                "reviewBody": r.message,
                "datePublished": r.createdAt,
              })),
            }),
          }),
        }}
      />

      <ProductPageClient product={product} whatsapp={whatsapp} />
    </>
  )
}