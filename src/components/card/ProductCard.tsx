/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
"use client"

import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import type { Product } from "@/app/boutique/actions"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { useWishlist } from "@/context/WishlistContext"
import { showAddToCartToast } from "../toast/AddToCart"
type AccountType = "PARTICULIER" | "PROFESSIONNEL" | null

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg key={star} width="10" height="10" viewBox="0 0 24 24"
            fill={star <= rating ? "#111" : "none"}
            stroke={star <= rating ? "#111" : "#d1d5db"}
            strokeWidth="1.5"
          >
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
        ))}
      </div>
      <span className="text-[10px] text-gray-400">({count})</span>
    </div>
  )
}

function CartIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  )
}


function QuickViewModal({
  product, accountType, imageUrl, onClose
}: {
  product: Product
  accountType: AccountType
  imageUrl: string | null
  onClose: () => void
}) {
  const isPro = accountType === "PROFESSIONNEL"
  const activeVariants = product.variants.filter((v) => v.isActive)
  const firstAvailable = activeVariants.find((v) => v.stock > 0) ?? activeVariants[0] ?? product.variants[0]
  const [selectedVariant, setSelectedVariant] = useState(firstAvailable)
  const allOutOfStock = activeVariants.every((v) => v.stock === 0)
  const isRupture = selectedVariant.stock === 0

  const basePrice = selectedVariant.priceParticulier
  const discountPercentRaw = selectedVariant.discountParticulier
  const particulierPrice = discountPercentRaw != null ? basePrice * (1 - discountPercentRaw / 100) : basePrice

  const stockBelowMoqPro = isPro && selectedVariant.stock > 0 && selectedVariant.stock < (selectedVariant.moqPro ?? 1)
  const effectivelyPro = isPro && !stockBelowMoqPro

  const sortedTiers = [...(selectedVariant.pricingTiers ?? [])].sort((a, b) => a.minQty - b.minQty)
  const effectiveTier = sortedTiers[0] ?? null
  const proOriginalPrice = effectiveTier?.pricePro ?? null
  const proDiscountPct = (effectiveTier?.discountPro != null && effectiveTier.discountPro > 0) ? effectiveTier.discountPro : null
  const proDisplayPrice = (proOriginalPrice != null && proDiscountPct != null)
    ? proOriginalPrice * (1 - proDiscountPct / 100)
    : proOriginalPrice ?? basePrice

  const displayPrice = effectivelyPro ? proDisplayPrice : particulierPrice
  const originalPrice = effectivelyPro
    ? (proDiscountPct != null ? proOriginalPrice : null)
    : (discountPercentRaw != null ? basePrice : null)
  const hasDiscount = effectivelyPro ? proDiscountPct != null : discountPercentRaw != null
  const discountPercent = hasDiscount ? (effectivelyPro ? proDiscountPct : Math.round(discountPercentRaw!)) : null
  const moqPro = selectedVariant.moqPro ?? 1

  const { isWished, toggle: toggleWishlist } = useWishlist()
  const { user } = useAuth()
  const wished = isWished(product.id)

  useEffect(() => {
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = ""
      document.removeEventListener("keydown", onKey)
    }
  }, [onClose])

  useEffect(() => {
    const available = activeVariants.find((v) => v.stock > 0) ?? activeVariants[0] ?? product.variants[0]
    setSelectedVariant(available)
  }, [product])

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center sm:px-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70" />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ type: "spring", damping: 32, stiffness: 320 }}
        drag="y"
        dragConstraints={{ top: 0 }}
        dragElastic={{ top: 0, bottom: 0.3 }}
        onDragEnd={(_, info) => { if (info.offset.y > 80) onClose() }}
        className="relative w-full sm:max-w-5xl bg-white sm:rounded-2xl rounded-t-2xl overflow-hidden z-10 sm:max-h-[85vh] max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

        <div className="flex flex-col sm:flex-row flex-1 sm:overflow-hidden overflow-y-auto">
          <div className="w-full sm:w-[42%] flex-shrink-0 bg-[#F8F8F8] relative sm:aspect-square">
            {imageUrl ? (
              <img src={imageUrl} alt={product.title} className="w-full h-auto sm:absolute sm:inset-0 sm:h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21,15 16,10 5,21" />
                </svg>
              </div>
            )}

            {isRupture && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white bg-black/50 px-3 py-1.5 rounded-xl">
                  Rupture de stock
                </span>
              </div>
            )}


          </div>

          <div className="flex-1 flex flex-col sm:overflow-y-auto">
            <div className="flex items-center justify-between px-6 pt-5 pb-0">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em]">
                {product.category?.name}
              </span>
              <button
                onClick={onClose}
                className="hidden sm:flex w-8 h-8 rounded-xl items-center justify-center cursor-pointer flex-shrink-0"
                style={{ backgroundColor: "#295DA9" }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="px-6 pt-3 pb-6 flex flex-col gap-4 flex-1">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-black tracking-tight leading-snug">
                  {product.title}
                </h2>
                <div className="mt-1.5">
                  <StarRating rating={4} count={0} />
                </div>
              </div>

              {product.description && (
                <p className="text-sm text-gray-400 leading-relaxed overflow-hidden" style={{ display: "-webkit-box", WebkitLineClamp: isPro ? 2 : 4, WebkitBoxOrient: "vertical" }}>
                  {product.description}
                </p>
              )}

              <div className="h-px bg-gray-100" />

              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-end gap-2">
                    <span className={`text-2xl font-bold leading-none ${isRupture ? "text-gray-400" : "text-black"}`}>
                      {Math.round(displayPrice)} MAD
                    </span>
                    {hasDiscount && originalPrice && !isRupture && (
                      <>
                        <span className="text-sm text-gray-400 line-through leading-none">
                          {Math.round(originalPrice)} MAD
                        </span>
                        <span className="text-[10px] font-bold text-white bg-[#E8642A] px-1.5 py-0.5 rounded-full leading-none">
                          -{discountPercent}%
                        </span>
                      </>
                    )}
                  </div>
                  {effectivelyPro && (
                    <p className="text-xs text-[#295DA9] font-medium mt-0.5">
                      MOQ Pro : {moqPro} unité{moqPro > 1 ? "s" : ""}
                    </p>
                  )}
                </div>

                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${isRupture ? "bg-red-50 text-red-500" : "bg-emerald-50 text-emerald-600"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isRupture ? "bg-red-400" : "bg-emerald-500"}`} />
                  {isRupture ? "Rupture" : "En stock"}
                </div>
              </div>

              {activeVariants.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeVariants.map((v) => (
                    <button key={v.id} onClick={() => setSelectedVariant(v)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all cursor-pointer ${selectedVariant.id === v.id ? "border-[#295DA9] bg-[#295DA9]/5 text-[#295DA9]" : v.stock === 0 ? "border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                      {v.label}
                    </button>
                  ))}
                </div>
              )}

              {effectivelyPro && selectedVariant.pricingTiers && selectedVariant.pricingTiers.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                    Tarifs dégressifs
                  </p>
                  <div className="rounded-xl border border-gray-100 overflow-hidden">
                    <div className="grid grid-cols-4 px-3 py-2 bg-gray-50 border-b border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Qté min</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Qté max</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Prix pro</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">Remise</p>
                    </div>
                    {selectedVariant.pricingTiers.slice(0, 3).map((tier, i) => {
                      const tierDiscountPct = (tier.discountPro != null && tier.discountPro > 0) ? tier.discountPro : null
                      const tierDisplayPrice = tierDiscountPct != null
                        ? Math.round(tier.pricePro * (1 - tierDiscountPct / 100))
                        : Math.round(tier.pricePro)
                      return (
                        <div key={i} className="grid grid-cols-4 px-3 py-2 border-t border-gray-50 bg-white">
                          <p className="text-xs font-semibold text-gray-700">{tier.minQty}</p>
                          <p className="text-xs font-semibold text-gray-700">{tier.maxQty ?? "∞"}</p>
                          <p className="text-xs font-bold text-[#295DA9]">{tierDisplayPrice} MAD</p>
                          <p className="text-xs font-semibold text-gray-400">
                            {tierDiscountPct != null ? `-${tierDiscountPct}%` : "—"}
                          </p>
                        </div>
                      )
                    })}
                    {selectedVariant.pricingTiers.length > 3 && (
                      <div className="px-3 py-1.5 border-t border-gray-50 bg-gray-50">
                        <p className="text-[10px] text-gray-400">+{selectedVariant.pricingTiers.length - 3} palier{selectedVariant.pricingTiers.length - 3 > 1 ? "s" : ""} — voir le produit</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-auto pt-2">
                <Link
                  href={`/boutique/${product.slug}`}
                  onClick={onClose}
                  className="flex-1 h-12 flex items-center justify-center rounded-full text-sm font-semibold text-white text-center hover:opacity-90 transition-opacity cursor-pointer"
                  style={{ backgroundColor: allOutOfStock ? "#9ca3af" : "#295DA9" }}
                >
                  Voir le produit
                </Link>
                <button
                  onClick={async (e) => { e.preventDefault(); e.stopPropagation(); if (!user) return; await toggleWishlist(product.id) }}
                  disabled={!user}
                  className="flex-none w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ borderColor: wished ? "#295DA9" : "#e5e7eb" }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24"
                    fill={wished ? "#295DA9" : "none"}
                    stroke={wished ? "#295DA9" : "#9ca3af"}
                    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  )
}

type Props = {
  product: Product
  accountType: AccountType
  onAddToCart?: (product: Product) => void
  rating?: number
  reviewCount?: number
}


const CartSvg = () => (
<svg  height="20" viewBox="0 0 21 23" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M11.347 21.6938H8.24288C4.82838 21.6938 3.12113 21.6938 2.06056 20.6332C1 19.5727 1 17.8654 1 14.4509V10.3121C1 8.36069 1 7.386 1.60633 6.77967C2.21266 6.17334 3.18735 6.17334 5.13879 6.17334H13.4164C15.3678 6.17334 16.3425 6.17334 16.9488 6.77967C17.5552 7.386 17.5552 8.36069 17.5552 10.3121V12.3815" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M13.4162 8.76023C13.4162 4.76009 11.5641 1 9.27746 1C6.99078 1 5.13867 4.76009 5.13867 8.76023M13.4162 18.5899H19.6244M16.5203 21.6939V15.4858" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
)

const CheckSvg = () => (
<svg  height="20" viewBox="0 0 20 23" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M11.347 21.6933H8.24288C4.82838 21.6933 3.12113 21.6933 2.06056 20.6327C1 19.5722 1 17.8649 1 14.4504V10.3116C1 8.3602 1 7.38552 1.60633 6.77918C2.21266 6.17285 3.18735 6.17285 5.13879 6.17285H13.4164C15.3678 6.17285 16.3425 6.17285 16.9488 6.77918C17.5552 7.38552 17.5552 8.3602 17.5552 10.3116V12.381" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M13.4162 8.76023C13.4162 4.76009 11.5641 1 9.27746 1C6.99078 1 5.13867 4.76009 5.13867 8.76023" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M13 18C13.6667 18.6667 14.2845 21.3578 15 21C16 20.5 17 18.5 19 16" stroke="black" stroke-width="2" stroke-linecap="round"/>
</svg>

)

export default function ProductCard({ product, accountType, onAddToCart }: Props) {
  const reviews = (product as any).reviews ?? []
  const reviewCount = reviews.length
  const rating = reviewCount > 0 ? Math.round(reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviewCount) : 0
  const { isWished, toggle: toggleWishlist } = useWishlist()
  const { user } = useAuth()
  const wished = isWished(product.id)
  const [cartAdded, setCartAdded] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [progress, setProgress] = useState(0)
  const [quickView, setQuickView] = useState(false)

  const primaryImage = product.images.find((i) => i.isPrimary) ?? product.images[0]
  const activeVariants = product.variants.filter((v) => v.isActive)
  const firstAvailableVariant = activeVariants.find((v) => v.stock > 0) ?? activeVariants[0] ?? product.variants[0]
  const firstVariant = firstAvailableVariant
  const isPro = accountType === "PROFESSIONNEL"
  const { addItem } = useCart()
  const allOutOfStock = product.status === "OUT_OF_STOCK" || activeVariants.every((v) => v.stock === 0)
  const isRupture = allOutOfStock

  const basePrice = firstVariant?.priceParticulier ?? 0
  const discountPercentRaw = firstVariant?.discountParticulier ?? null
  const particulierPrice = discountPercentRaw != null
    ? basePrice * (1 - discountPercentRaw / 100)
    : basePrice

  const stockBelowMoqPro = isPro && (firstVariant?.stock ?? 0) > 0 && (firstVariant?.stock ?? 0) < (firstVariant?.moqPro ?? 1)
  const effectivelyPro = isPro && !stockBelowMoqPro

  const sortedTiers = [...(firstVariant?.pricingTiers ?? [])].sort((a, b) => a.minQty - b.minQty)
  const effectiveTier = sortedTiers[0] ?? null
  const proOriginalPrice = effectiveTier?.pricePro ?? null
  const proDiscountPct = (effectiveTier?.discountPro != null && effectiveTier.discountPro > 0)
    ? effectiveTier.discountPro
    : null
  const proDisplayPrice = (proOriginalPrice != null && proDiscountPct != null)
    ? proOriginalPrice * (1 - proDiscountPct / 100)
    : proOriginalPrice ?? basePrice

  const displayPrice = effectivelyPro ? proDisplayPrice : particulierPrice
  const originalPrice = effectivelyPro
    ? (proDiscountPct != null ? proOriginalPrice : null)
    : (discountPercentRaw != null ? basePrice : null)
  const hasDiscount = effectivelyPro ? proDiscountPct != null : discountPercentRaw != null
  const discountPercent = hasDiscount
    ? effectivelyPro ? proDiscountPct : Math.round(discountPercentRaw!)
    : null
  const moqPro = firstVariant?.moqPro ?? 1
  const imageUrl = primaryImage?.url ? `${process.env.NEXT_PUBLIC_API_URL}${primaryImage.url}` : null
  const circumference = 2 * Math.PI * 18

  useEffect(() => {
    if (!hovered) { setProgress(0); return }
    const duration = 2500
    const interval = 16
    const step = (interval / duration) * 100
    let current = 0
    const timer = setInterval(() => {
      current += step
      if (current >= 100) {
        setProgress(100)
        clearInterval(timer)
        setTimeout(() => setQuickView(true), 80)
      } else {
        setProgress(current)
      }
    }, interval)
    return () => clearInterval(timer)
  }, [hovered])

  const handleCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isRupture) return
    setCartAdded(true)

    const stock = firstVariant?.stock ?? 0
    const moqPart = firstVariant?.moqParticulier ?? 1
    const moqProVal = firstVariant?.moqPro ?? 1
    const qty = effectivelyPro ? Math.min(moqProVal, stock) : Math.min(moqPart, stock)

    addItem({
      productId: product.id,
      variantId: firstVariant.id,
      slug: product.slug,
      title: product.title,
      variantLabel: firstVariant.label,
      imageUrl: primaryImage?.url ?? null,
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
        value: Math.round(displayPrice),
        currency: "MAD",
      })
    }
    onAddToCart?.(product)
    showAddToCartToast()
    setTimeout(() => setCartAdded(false), 1500)
  }

  const handleWish = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) return
    await toggleWishlist(product.id)
  }

  return (
    <>
      <Link href={`/boutique/${product.slug}`} className="block group">
        <motion.div
          whileHover={!isRupture ? { y: -2 } : {}}
          transition={{ duration: 0.2 }}
          className="overflow-hidden bg-white"
        >
          <div
            className="relative w-full aspect-square rounded-2xl overflow-hidden"
            style={{ backgroundColor: isRupture ? "#f3f3f3" : "#F8F8F8" }}
            onMouseEnter={() => !isRupture && setHovered(true)}
            onMouseLeave={() => { setHovered(false); setProgress(0) }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.title}
                className="w-full h-full object-cover rounded-2xl"
                style={{ filter: isRupture ? "grayscale(0.1) opacity(0.5)" : "none" }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.2">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21,15 16,10 5,21" />
                </svg>
              </div>
            )}

            {isRupture && (
              <div className="absolute bottom-2 left-2 right-2 flex justify-center">
                <span className="text-[9px] font-bold uppercase tracking-widest text-white bg-black/50 px-2.5 py-1 rounded-lg">
                  Rupture de stock
                </span>
              </div>
            )}

            <AnimatePresence>
              {hovered && !isRupture && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{ backgroundColor: "#295ca9b0" }}
                  onClick={(e) => { e.stopPropagation() }}
                >
                  <div className="relative w-11 h-11 flex items-center justify-center">
                    <svg width="44" height="44" viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
                      <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
                      <circle
                        cx="22" cy="22" r="18"
                        fill="none"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference - (progress / 100) * circumference}
                      />
                    </svg>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {hasDiscount && discountPercent && !isRupture && (
              <div className="absolute top-2 left-2 w-11 h-5 flex items-center justify-center bg-[#E8642A] text-white text-[10px] font-bold rounded-xl z-10">
                -{discountPercent}%
              </div>
            )}

            <button
              onClick={handleWish}
              disabled={!user}
              className="absolute top-2 right-2 w-9 h-9 rounded-xl flex items-center justify-center z-10 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              style={{ backgroundColor: isRupture ? "#9ca3af" : wished ? "#295DA9" : "#295DA9" }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24"
                fill={wished ? "white" : "none"}
                stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
              </svg>
            </button>
          </div>

          <div className="py-2.5">
            <div className="flex items-end gap-1">
              <div className="min-w-0" style={{ width: isPro ? "72%" : "80%" }}>
                <p className={`text-sm sm:text-base font-bold truncate leading-tight ${isRupture ? "text-gray-400" : "text-black"}`}>
                  {product.title}
                </p>
                <div className="mt-0.5">
                  <StarRating rating={rating} count={reviewCount} />
                </div>
                <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                  <span className={`text-sm font-bold ${isRupture ? "text-gray-400" : "text-black"}`}>
                    {Math.round(isRupture ? basePrice : displayPrice)} MAD
                  </span>
                  {hasDiscount && originalPrice && !isRupture && (
                    <span className="text-[10px] text-gray-400 line-through">
                      {Math.round(originalPrice)} MAD
                    </span>
                  )}
                </div>
                {effectivelyPro && !isRupture && (
                  <p className="text-[10px] text-[#295DA9] font-medium mt-0.5">
                    MOQ Pro : {moqPro} unité{moqPro > 1 ? "s" : ""}
                  </p>
                )}
              </div>

              <div
                className="flex flex-col items-end justify-end gap-1.5 pb-0.5"
                style={{ width: isPro ? "28%" : "20%" }}
              >
                <motion.button
                  onClick={handleCart}
                  whileTap={!isRupture ? { scale: 0.88 } : {}}
                  animate={{ backgroundColor: isRupture ? "#e5e5e5" : cartAdded ? "#295DA940" : "#E5E5E5" }}
                  transition={{ duration: 0.2 }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
                  style={{ color: cartAdded && !isRupture ? "#295DA9" : "#aaa" }}
                  disabled={isRupture}
                >
                  {cartAdded && !isRupture ? <CheckSvg /> : <CartSvg />}
                </motion.button>


              </div>
            </div>
          </div>
        </motion.div>
      </Link>

      <AnimatePresence>
        {quickView && (
          <QuickViewModal
            product={product}
            accountType={accountType}
            imageUrl={imageUrl}
            onClose={() => { setQuickView(false); setHovered(false); setProgress(0) }}
          />
        )}
      </AnimatePresence>
    </>
  )
}