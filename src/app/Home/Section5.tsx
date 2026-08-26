/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import type { Section5Data, Section3Product } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

type Props = { data: Section5Data }

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(star => (
          <svg key={star} width="13" height="13" viewBox="0 0 24 24"
            fill={star <= rating ? "white" : "none"}
            stroke={star <= rating ? "white" : "rgba(255,255,255,0.4)"}
            strokeWidth="1.5">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
        ))}
      </div>
      <span className="text-xs text-white/60">({count})</span>
    </div>
  )
}

function CartSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M1.58301 1.5835H3.16634L5.30384 11.4793C5.39031 11.8145 5.58421 12.112 5.85586 12.3265C6.12752 12.541 6.46196 12.6605 6.80801 12.6668H14.5663C14.9259 12.6782 15.2786 12.5668 15.5664 12.351C15.8542 12.1351 16.0599 11.8277 16.1497 11.4793L17.4163 5.54183H4.03717" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.33268 17.4168C6.76991 17.4168 7.12435 17.0624 7.12435 16.6252C7.12435 16.1879 6.76991 15.8335 6.33268 15.8335C5.89546 15.8335 5.54102 16.1879 5.54102 16.6252C5.54102 17.0624 5.89546 17.4168 6.33268 17.4168Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.0417 17.4168C15.4789 17.4168 15.8333 17.0624 15.8333 16.6252C15.8333 16.1879 15.4789 15.8335 15.0417 15.8335C14.6044 15.8335 14.25 16.1879 14.25 16.6252C14.25 17.0624 14.6044 17.4168 15.0417 17.4168Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const POSITIONS: { top: string; right: string }[] = [
    { top: "57%", right: "6%" },
    { top: "40%", right: "9%" },
    { top: "23%", right: "12%" },
]
function ProductCard5({ product, index }: { product: Section3Product; index: number }) {
  const { addItem } = useCart()
  const { accountType } = useAuth()
  const [cartAdded, setCartAdded] = useState(false)

  const reviews = (product as any).reviews ?? []
  const reviewCount = reviews.length
  const rating = reviewCount > 0 ? Math.round(reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviewCount) : 0

  const activeVariants = product.variants.filter(v => v.isActive)
  const firstVariant = activeVariants.find(v => v.stock > 0) ?? activeVariants[0] ?? product.variants[0]
  const isPro = accountType === "PROFESSIONNEL"
  const isRupture = !firstVariant || firstVariant.stock === 0

  const basePrice = firstVariant?.priceParticulier ?? 0
  const discountPercentRaw = firstVariant?.discountParticulier ?? null
  const hasDiscount = discountPercentRaw != null
  const price = hasDiscount ? Math.round(basePrice * (1 - discountPercentRaw! / 100)) : Math.round(basePrice)

  const img = product.images.find(x => x.isPrimary) ?? product.images[0]
  const imageUrl = img?.url ? `${IMG_BASE}${img.url}` : null

  const handleCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isRupture || !firstVariant) return
    setCartAdded(true)
    const stock = firstVariant.stock
    const moqPart = firstVariant.moqParticulier ?? 1
    const moqProVal = firstVariant.moqPro ?? 1
    const qty = isPro ? Math.min(moqProVal, stock) : Math.min(moqPart, stock)
    addItem({
      productId: product.id,
      variantId: firstVariant.id,
      slug: product.slug,
      title: product.title,
      variantLabel: firstVariant.label,
      imageUrl: img?.url ?? null,
      priceParticulier: firstVariant.priceParticulier,
      discountParticulier: firstVariant.discountParticulier,
      moqParticulier: moqPart,
      moqPro: moqProVal,
      pricingTiers: firstVariant.pricingTiers ?? [],
      stock,
      qty,
    })
    setTimeout(() => setCartAdded(false), 1500)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: index * 0.12 }}
      className="absolute"
      style={{
        top: POSITIONS[index]?.top,
        right: POSITIONS[index]?.right,
        width: "48vw",
        maxWidth: 680,
      }}
    >
      <div
        className="rounded-2xl overflow-hidden flex flex-row"
        style={{
          background: "rgba(255,255,255,0.12)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.25)",
          height: 200,
        }}
      >
        <div className="flex-1 flex flex-col justify-center gap-3 p-6 min-w-0">
          {hasDiscount && (
            <span className="self-start px-2.5 py-1 rounded-lg bg-[#E8642A] text-white text-xs font-bold">
              -{discountPercentRaw}%
            </span>
          )}
          <p className="text-white font-black text-lg leading-tight line-clamp-2">{product.title}</p>
          <div className="flex items-center gap-3">
            <span className="text-white text-xl font-black">{price} MAD</span>
            <StarRating rating={rating} count={reviewCount} />
          </div>
          <button
            onClick={handleCart}
            disabled={isRupture}
            className="flex items-center gap-2 self-start px-4 py-2.5 rounded-full text-white text-sm font-bold transition-all disabled:opacity-40 cursor-pointer"
            style={{ backgroundColor: cartAdded ? "#10b981" : "#2579C8" }}
          >
            {cartAdded ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>
                Ajouté !
              </>
            ) : (
              <>
                Ajouter au panier
                <CartSvg />
              </>
            )}
          </button>
        </div>
        <Link href={`/boutique/${product.slug}`} className="flex-1 overflow-hidden min-w-0">
          {imageUrl ? (
            <img src={imageUrl} alt={product.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-white/10">
              <span className="text-white/30 text-3xl font-black">{product.title[0]}</span>
            </div>
          )}
        </Link>
      </div>
    </motion.div>
  )
}

export default function Section5({ data }: Props) {
  if (!data || data.products.length === 0) return null

  return (
    <section className="relative w-full overflow-hidden hidden lg:block">
      {data.image ? (
        <img src={`${IMG_BASE}${data.image}`} alt="" className="w-full h-auto block" />
      ) : (
        <div className="w-full" style={{ paddingBottom: "56.25%" }} />
      )}
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute inset-0 z-10">
        {data.products.map((sp, i) => (
          <ProductCard5 key={sp.id} product={sp.product} index={i} />
        ))}
      </div>
    </section>
  )
}