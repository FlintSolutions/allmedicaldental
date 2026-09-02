/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useState, useRef } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import type { Section5Data, Section3Product } from "./actions"
import { showAddToCartToast } from "@/components/toast/AddToCart"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

type Props = { data: Section5Data }

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(star => (
          <svg key={star} width="13" height="13" viewBox="0 0 24 24"
            fill={star <= rating ? "#2579C8" : "none"}
            stroke={star <= rating ? "#2579C8" : "rgba(0,0,0,0.2)"}
            strokeWidth="1.5">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
        ))}
      </div>
      <span className="text-xs text-black/50">({count})</span>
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

function CircleArrow({ dir, disabled, onClick }: { dir: "left" | "right"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${disabled ? "bg-white/20 text-white/30 cursor-not-allowed" : "bg-white/30 text-white hover:bg-white/50"}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {dir === "left" ? <polyline points="15,18 9,12 15,6" /> : <polyline points="9,6 15,12 9,18" />}
      </svg>
    </button>
  )
}

const POSITIONS: { top: string; right: string }[] = [
  { top: "59%", right: "4%" },
  { top: "39%", right: "7%" },
  { top: "19%", right: "10%" },
]

function ProductCard5Desktop({ product, index }: { product: Section3Product; index: number }) {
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
    if (typeof window !== "undefined" && (window as any).fbq) {
      (window as any).fbq("track", "AddToCart", {
        content_ids: [String(product.id)],
        content_name: product.title,
        content_type: "product",
        value: Math.round(price * qty),
        currency: "MAD",
      })
    }
    showAddToCartToast()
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
        width: "50vw",
        maxWidth: 720,
      }}
    >
      <div
        className="rounded-2xl overflow-hidden flex flex-row"
        style={{
          background: "#DFECF3",
          border: "1px solid rgba(0,0,0,0.06)",
          height: 240,
        }}
      >
        <div className="flex flex-col justify-center gap-3 p-6 min-w-0" style={{ flex: "1 1 0", overflow: "hidden" }}>
          {hasDiscount && (
            <span className="self-start px-2.5 py-1 rounded-full bg-[#E8642A] text-white text-xs font-bold">
              -{discountPercentRaw}%
            </span>
          )}
          <p className="text-black font-black leading-tight line-clamp-2" style={{ fontSize: "24px", fontFamily: "MozillaHeadline, Arial, sans-serif" }}>{product.title}</p>
          <div className="flex items-end gap-1">
            <span className="text-black font-black" style={{ fontSize: "20px" }}>{price}</span>
            <span className="text-black/50 font-light text-xs mb-0.5">MAD</span>
          </div>
          <StarRating rating={rating} count={reviewCount} />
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
        <Link
          href={`/boutique/${product.slug}`}
          className="flex-shrink-0 overflow-hidden"
          style={{ width: 240, height: 240 }}
        >
          {imageUrl ? (
            <img src={imageUrl} alt={product.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-black/5">
              <span className="text-black/20 text-3xl font-black">{product.title[0]}</span>
            </div>
          )}
        </Link>
      </div>
    </motion.div>
  )
}

function ProductCard5Mobile({ product }: { product: Section3Product }) {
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
    if (typeof window !== "undefined" && (window as any).fbq) {
      (window as any).fbq("track", "AddToCart", {
        content_ids: [String(product.id)],
        content_name: product.title,
        content_type: "product",
        value: Math.round(price * qty),
        currency: "MAD",
      })
    }
    showAddToCartToast()
    setTimeout(() => setCartAdded(false), 1500)
  }

  return (
    <div
      className="rounded-2xl overflow-hidden flex flex-row flex-shrink-0"
      style={{
        background: "#DFECF3",
        border: "1px solid rgba(0,0,0,0.06)",
        width: "90vw",
        height: 220,
      }}
    >
      <div className="flex flex-col justify-center gap-2.5 p-4 min-w-0" style={{ flex: "1 1 0", overflow: "hidden" }}>
        {hasDiscount && (
          <span className="self-start px-2 py-0.5 rounded-full bg-[#E8642A] text-white text-[10px] font-bold">
            -{discountPercentRaw}%
          </span>
        )}
        <p className="text-black font-black leading-snug line-clamp-2" style={{ fontSize: "24px", fontFamily: "MozillaHeadline, Arial, sans-serif" }}>{product.title}</p>
        <div className="flex items-end gap-1">
          <span className="text-black font-black" style={{ fontSize: "20px" }}>{price}</span>
          <span className="text-black/50 font-light text-xs mb-0.5">MAD</span>
        </div>
        <StarRating rating={rating} count={reviewCount} />
        <button
          onClick={handleCart}
          disabled={isRupture}
          className="flex items-center gap-1.5 self-start px-3 py-2 rounded-full text-white text-xs font-bold transition-all disabled:opacity-40 cursor-pointer"
          style={{ backgroundColor: cartAdded ? "#10b981" : "#2579C8" }}
        >
          {cartAdded ? (
            <>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>
              Ajouté !
            </>
          ) : (
            <>
              Ajouter
              <CartSvg />
            </>
          )}
        </button>
      </div>
      <Link
        href={`/boutique/${product.slug}`}
        className="flex-shrink-0 overflow-hidden"
        style={{ width: 220, height: 220 }}
      >
        {imageUrl ? (
          <img src={imageUrl} alt={product.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-black/5">
            <span className="text-black/20 text-2xl font-black">{product.title[0]}</span>
          </div>
        )}
      </Link>
    </div>
  )
}

export default function Section5({ data }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  if (!data || data.products.length === 0) return null

  const products = data.products.map(sp => sp.product)

  const scrollTo = (index: number) => {
    if (!scrollRef.current) return
    const clampedIndex = Math.max(0, Math.min(index, products.length - 1))
    const vw = window.innerWidth / 100
    const cardWidth = 90 * vw
    const gap = 5 * vw
    const offset = clampedIndex * (cardWidth + gap)
    scrollRef.current.scrollTo({ left: offset, behavior: "smooth" })
    setCurrentIndex(clampedIndex)
  }

  return (
    <>
      <section className="relative w-full overflow-hidden hidden lg:block">
        {data.image ? (
          <img src={`${IMG_BASE}${data.image}`} alt="" className="w-full h-auto block" />
        ) : (
          <div className="w-full" style={{ paddingBottom: "56.25%" }} />
        )}
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 z-10">
          {products.map((product, i) => (
            <ProductCard5Desktop key={product.id} product={product} index={i} />
          ))}
        </div>
      </section>

      <section
        className="relative w-full flex lg:hidden flex-col overflow-hidden py-14"
        style={{
          backgroundImage: data.image ? `url(${IMG_BASE}${data.image})` : undefined,
          backgroundColor: data.image ? undefined : "#2579C8",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 flex flex-col gap-5">
          <div
            ref={scrollRef}
            className="flex overflow-x-auto"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              WebkitOverflowScrolling: "touch" as React.CSSProperties["WebkitOverflowScrolling"],
            }}
          >
            {products.map((product, i) => {
              const isFirst = i === 0
              const isLast = i === products.length - 1
              return (
                <div
                  key={product.id}
                  style={{
                    flexShrink: 0,
                    marginLeft: isFirst ? "5vw" : "5vw",
                    marginRight: isLast ? "5vw" : "0",
                  }}
                >
                  <ProductCard5Mobile product={product} />
                </div>
              )
            })}
          </div>
          <div className="flex items-center justify-center gap-3">
            <CircleArrow dir="left" disabled={currentIndex === 0} onClick={() => scrollTo(currentIndex - 1)} />
            <CircleArrow dir="right" disabled={currentIndex === products.length - 1} onClick={() => scrollTo(currentIndex + 1)} />
          </div>
        </div>
      </section>
    </>
  )
}