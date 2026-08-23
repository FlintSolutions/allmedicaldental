/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
"use client"

import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import { useCart } from "@/context/CartContext"
import type { Product, Variant, PricingTier } from "./actions"
import { useWishlist } from "@/context/WishlistContext"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg key={star} width="18" height="18" viewBox="0 0 24 24"
            fill={star <= rating ? "#111" : "none"}
            stroke={star <= rating ? "#111" : "#d1d5db"}
            strokeWidth="1.5"
          >
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
          </svg>
        ))}
      </div>
      <span className="text-sm text-gray-400">({count} avis)</span>
    </div>
  )
}


function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? "#E8642A" : "none"} stroke={filled ? "#E8642A" : "#9ca3af"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.122.554 4.112 1.523 5.84L.057 23.428a.5.5 0 00.611.617l5.757-1.505A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.698-.513-5.236-1.406l-.374-.218-3.878 1.013 1.037-3.788-.232-.384A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
    </svg>
  )
}

function getActiveTier(tiers: PricingTier[], qty: number): PricingTier | null {
  if (!tiers.length) return null
  const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty)
  let active: PricingTier | null = null
  for (const tier of sorted) { if (qty >= tier.minQty) active = tier }
  return active
}

function FlameIconColored({ color }: { color: string }) {
  return (
    <svg width="15" height="18" viewBox="0 0 15 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4.55691 6.01804L4.55524 6.01885L4.55274 6.02048L4.55691 6.01804ZM12.852 5.86587C12.7942 5.81103 12.7298 5.76322 12.6603 5.72346C12.5621 5.66701 12.4531 5.63082 12.34 5.61713C12.2269 5.60345 12.1121 5.61256 12.0028 5.64391C11.8934 5.67525 11.7918 5.72817 11.7042 5.79938C11.6167 5.87058 11.545 5.95858 11.4936 6.05791C11.2063 6.61017 10.8104 7.10179 10.3286 7.50474C10.4024 7.09911 10.4397 6.68797 10.4403 6.27599C10.4422 5.02288 10.1039 3.79167 9.45975 2.70784C8.81563 1.62401 7.88875 0.726311 6.77359 0.106231C6.65072 0.0380629 6.51212 0.00152321 6.37082 4.66032e-05C6.22952 -0.00143001 6.09015 0.032205 5.96582 0.0977897C5.84149 0.163374 5.73629 0.258755 5.66009 0.374964C5.58389 0.491173 5.53921 0.624394 5.53025 0.762104C5.48345 1.53358 5.27682 2.28776 4.92288 2.979C4.56894 3.67023 4.07503 4.28415 3.47107 4.7836L3.2794 4.93577C2.64729 5.35083 2.08788 5.86273 1.62273 6.45176C0.899619 7.34127 0.398712 8.38307 0.159733 9.49453C-0.079246 10.606 -0.0497219 11.7565 0.245964 12.8549C0.541649 13.9533 1.09536 14.9693 1.86318 15.8223C2.63101 16.6753 3.59182 17.3419 4.66941 17.7692C4.79592 17.8195 4.93316 17.8387 5.06903 17.825C5.20491 17.8113 5.33526 17.7652 5.44861 17.6908C5.56196 17.6164 5.65483 17.5159 5.71905 17.3981C5.78328 17.2804 5.81688 17.1491 5.81691 17.0157C5.81689 16.9295 5.80283 16.8438 5.77525 16.7618C5.58924 16.0774 5.53555 15.3652 5.61691 14.6616C6.40544 16.1139 7.6714 17.265 9.2111 17.9295C9.39899 18.0113 9.61122 18.0223 9.80693 17.9605C11.0232 17.5771 12.1188 16.8964 12.9898 15.9831C13.8608 15.0698 14.4781 13.9542 14.7833 12.7423C15.0884 11.5304 15.0711 10.2625 14.7331 9.05892C14.395 7.85538 13.7475 6.75622 12.852 5.86587ZM9.59777 16.3069C8.87121 15.9477 8.23028 15.443 7.7167 14.8259C7.20312 14.2087 6.82839 13.4928 6.61692 12.7249C6.55236 12.4662 6.50228 12.2044 6.46692 11.9404C6.4432 11.7723 6.36627 11.6157 6.24689 11.4924C6.1275 11.3691 5.97163 11.2853 5.80108 11.2528C5.74863 11.243 5.69533 11.2381 5.64191 11.2382C5.49549 11.238 5.35162 11.2756 5.22478 11.347C5.09795 11.4184 4.99262 11.5212 4.91941 11.645C4.22815 12.8097 3.88059 14.1385 3.91524 15.4843C3.30703 15.0226 2.79871 14.4477 2.41974 13.7928C2.04077 13.1379 1.7987 12.4161 1.70754 11.6692C1.61638 10.9222 1.67796 10.1651 1.8887 9.44155C2.09944 8.71803 2.45516 8.04256 2.93523 7.45428C3.30025 6.99239 3.7399 6.59167 4.23691 6.26785C4.25844 6.25389 4.2793 6.23896 4.29941 6.2231C4.29941 6.2231 4.54607 6.02373 4.55441 6.01966C5.74199 5.03907 6.58678 3.72119 6.97109 2.24962C7.87895 3.06935 8.48423 4.15886 8.69293 5.34895C8.90163 6.53905 8.70208 7.76314 8.12526 8.83113C8.04892 8.97368 8.01757 9.13512 8.03515 9.29506C8.05274 9.45501 8.11847 9.60627 8.22406 9.72975C8.32964 9.85323 8.47034 9.94338 8.62837 9.98881C8.7864 10.0342 8.95467 10.0329 9.11193 9.98501C10.3883 9.59392 11.5114 8.8306 12.3303 7.79768C12.8225 8.50745 13.1444 9.31656 13.2718 10.1647C13.3993 11.0128 13.3291 11.8781 13.0664 12.6961C12.8038 13.514 12.3554 14.2635 11.7548 14.8887C11.1543 15.5139 10.4169 15.9987 9.59777 16.3069Z" fill={color} />
    </svg>
  )
}

function StockBadge({ stock, isRupture }: { stock: number; isRupture: boolean }) {
  if (isRupture) return (
    <div className="flex items-center gap-1.5"><FlameIconColored color="#9ca3af" /><span className="text-sm font-semibold text-gray-400">Rupture de stock</span></div>
  )
  if (stock < 20) return (
    <div className="flex items-center gap-1.5"><FlameIconColored color="#ef4444" /><span className="text-sm font-semibold text-red-500">Plus que {stock} en stock</span></div>
  )
  return (
    <div className="flex items-center gap-1.5"><FlameIconColored color="#E8642A" /><span className="text-sm font-semibold text-[#E8642A]">En stock</span></div>
  )
}

export default function ProductPageClient({ product }: { product: Product }) {
  const { user, isPro } = useAuth()
  const { addItem } = useCart()
  const { isWished, toggle: toggleWishlist } = useWishlist()
  const activeVariants = product.variants.filter((v) => v.isActive)
  const firstAvailable = activeVariants.find((v) => v.stock > 0) ?? activeVariants[0] ?? product.variants[0]
  const [selectedVariant, setSelectedVariant] = useState<Variant>(firstAvailable)
  const [selectedImage, setSelectedImage] = useState<string>(
    (product.images.find((i) => i.isPrimary) ?? product.images[0])?.url ?? ""
  )
  const [qty, setQty] = useState(1)

  useEffect(() => {
    if (isPro && selectedVariant.stock < selectedVariant.moqPro) {
      setQty(1)
    } else {
      setQty(isPro ? selectedVariant.moqPro : selectedVariant.moqParticulier)
    }
  }, [isPro, selectedVariant])
  const wished = isWished(product.id)
  const [added, setAdded] = useState(false)
  const [activeTab, setActiveTab] = useState<"description" | "caracteristiques" | "fiche" | "avis">("description")
  // const [mobileSheetOpen, setMobileSheetOpen] = useState(false)

  const isRupture = selectedVariant.stock === 0
  const basePrice = selectedVariant.priceParticulier
  const discountPercentRaw = selectedVariant.discountParticulier
  const particulierPrice = discountPercentRaw != null ? basePrice * (1 - discountPercentRaw / 100) : basePrice

  const stockBelowMoqPro = isPro && selectedVariant.stock > 0 && selectedVariant.stock < selectedVariant.moqPro


  const activeTier = useMemo(() => getActiveTier(selectedVariant.pricingTiers, qty), [selectedVariant.pricingTiers, qty])
  const sortedTiers = useMemo(() => [...selectedVariant.pricingTiers].sort((a, b) => a.minQty - b.minQty), [selectedVariant.pricingTiers])
  const effectiveTier = activeTier ?? sortedTiers[0] ?? null

  const activePricePro = effectiveTier?.pricePro ?? basePrice
  const activeDiscountPro = (effectiveTier?.discountPro != null && effectiveTier.discountPro > 0)
    ? effectiveTier.discountPro
    : null
  const proDisplayPrice = activeDiscountPro != null
    ? activePricePro * (1 - activeDiscountPro / 100)
    : activePricePro

  const effectivelyPro = isPro && !stockBelowMoqPro
  const displayPrice = effectivelyPro ? proDisplayPrice : particulierPrice
  const hasDiscount = effectivelyPro ? (activeDiscountPro != null) : discountPercentRaw != null
  const strikethroughPrice = effectivelyPro ? Math.round(activePricePro) : Math.round(basePrice)
  const discountBadge = effectivelyPro ? activeDiscountPro : (discountPercentRaw != null ? Math.round(discountPercentRaw) : null)
  const moq = effectivelyPro ? selectedVariant.moqPro : selectedVariant.moqParticulier

  const unitPrice = effectivelyPro ? proDisplayPrice : particulierPrice
  const qtyLabel = `${qty} x ${Math.round(unitPrice)} MAD/u`

  const handleVariantChange = (v: Variant) => {
    setSelectedVariant(v)
    setQty(isPro ? v.moqPro : v.moqParticulier)
  }

  const handleAddToCart = () => {
    const primaryImage = product.images.find(i => i.isPrimary) ?? product.images[0]
    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      title: product.title,
      variantLabel: selectedVariant.label,
      imageUrl: primaryImage?.url ?? null,
      priceParticulier: selectedVariant.priceParticulier,
      discountParticulier: selectedVariant.discountParticulier,
      moqParticulier: selectedVariant.moqParticulier,
      moqPro: selectedVariant.moqPro,
      pricingTiers: selectedVariant.pricingTiers,
      stock: selectedVariant.stock,
      qty,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const reviews = product.reviews ?? []
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0

  const tabs = [
    { id: "description", label: "Description" },
    { id: "caracteristiques", label: "Caractéristiques" },
    { id: "fiche", label: "Fiche technique" },
    { id: "avis", label: `Avis (${reviews.length})` },
  ] as const

  const characteristics = product.characteristics ? Object.entries(product.characteristics) : []
  const waLink = `https://wa.me/212600000000?text=Bonjour, je souhaite commander : ${encodeURIComponent(product.title)} (${qty} unité${qty > 1 ? "s" : ""})`

  // const RightPanel = ({ mobile = false }: { mobile?: boolean }) => (
  //   <div className={`flex flex-col gap-5 ${mobile ? "" : "w-full lg:w-[100%] lg:sticky lg:top-24"}`}>
  //     {!mobile && (
  //       <>
  //         <div className="flex items-center justify-between">
  //           <StarRating rating={4} count={0} />
  //           <StockBadge stock={selectedVariant.stock} isRupture={isRupture} />
  //         </div>
  //         <h1 className="text-3xl sm:text-4xl font-bold text-black tracking-tight leading-tight overflow-hidden" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
  //           {product.title}
  //         </h1>
  //       </>
  //     )}

  //     <div className="flex items-end gap-3">
  //       <span className={`text-4xl font-bold leading-none ${isRupture ? "text-gray-400" : "text-black"}`}>
  //         {Math.round(displayPrice)} MAD
  //       </span>
  //       {hasDiscount && !isRupture && (
  //         <>
  //           <span className="text-xl text-gray-400 line-through leading-none mb-0.5">
  //             {isPro ? Math.round(activePricePro) : Math.round(basePrice)} MAD
  //           </span>
  //           <span className="text-sm font-bold text-white bg-[#E8642A] px-2.5 py-1 rounded-full mb-0.5">
  //             -{isPro ? activeDiscountPro : Math.round(discountPercentRaw!)}%
  //           </span>
  //         </>
  //       )}
  //     </div>

  //     <div className="flex items-center gap-2">
  //       <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{isPro ? "MOQ Pro" : "MOQ"}</span>
  //       <span className="text-sm font-semibold text-[#295DA9]">{moq} unité{moq > 1 ? "s" : ""}</span>
  //     </div>

  //     {activeVariants.length > 1 && (
  //       <div className="space-y-2">
  //         <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Variante</p>
  //         <div className="flex flex-wrap gap-2">
  //           {activeVariants.map((v) => (
  //             <button key={v.id} onClick={() => handleVariantChange(v)} disabled={v.stock === 0}
  //               className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all cursor-pointer ${selectedVariant.id === v.id ? "border-[#295DA9] bg-[#295DA9]/5 text-[#295DA9]" : v.stock === 0 ? "border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed" : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"}`}>
  //               {v.label}
  //             </button>
  //           ))}
  //         </div>
  //       </div>
  //     )}

  //     {isPro && selectedVariant.pricingTiers.length > 0 && (
  //       <div className="space-y-2">
  //         <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tarifs dégressifs</p>
  //         <div className="rounded-xl border border-gray-100 overflow-hidden">
  //           <div className="grid grid-cols-3 px-4 py-2.5 bg-gray-50 border-b border-gray-100">
  //             <p className="text-[10px] font-bold text-gray-400 uppercase">Qté min</p>
  //             <p className="text-[10px] font-bold text-gray-400 uppercase">Qté max</p>
  //             <p className="text-[10px] font-bold text-gray-400 uppercase">Prix pro</p>
  //           </div>
  //           {selectedVariant.pricingTiers.map((tier, i) => {
  //             const isActive = activeTier?.minQty === tier.minQty
  //             const tierDiscountPct = (tier.discountPro != null && tier.discountPro > 0) ? tier.discountPro : null
  //             const tierDisplayPrice = tierDiscountPct != null
  //               ? Math.round(tier.pricePro * (1 - tierDiscountPct / 100))
  //               : Math.round(tier.pricePro)
  //             return (
  //               <button key={i} onClick={() => setQty(tier.minQty)}
  //                 className={`w-full grid grid-cols-4 px-4 py-2.5 border-t border-gray-50 transition-colors cursor-pointer text-left ${isActive ? "bg-[#295DA9]/5" : "bg-white hover:bg-gray-50"}`}>
  //                 <p className={`text-xs font-semibold ${isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tier.minQty}</p>
  //                 <p className={`text-xs font-semibold ${isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tier.maxQty ?? "∞"}</p>
  //                 <p className={`text-xs font-bold ${isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tierDisplayPrice} MAD</p>
  //                 <p className={`text-xs font-semibold ${isActive ? "text-[#295DA9]" : "text-gray-400"}`}>
  //                   {tierDiscountPct != null ? `-${tierDiscountPct}%` : "—"}
  //                 </p>
  //               </button>
  //             )
  //           })}
  //         </div>
  //       </div>
  //     )}

  //     <div className="flex items-center gap-3">
  //       <div className="flex items-center gap-2" style={{ width: "20%" }}>
  //         <button onClick={() => setQty(q => Math.max(moq, q - 1))} disabled={isRupture || qty <= moq}
  //           className="w-8 h-8 rounded-full flex items-center justify-center text-base font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex-shrink-0"
  //           style={{ backgroundColor: "#295DA9" }}>−</button>
  //         <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
  //           style={{ backgroundColor: "rgba(41,93,169,0.12)", color: "#295DA9" }}>{qty}</span>
  //         <button onClick={() => setQty(q => q + 1)} disabled={isRupture || qty >= selectedVariant.stock}
  //           className="w-8 h-8 rounded-full flex items-center justify-center text-base font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex-shrink-0"
  //           style={{ backgroundColor: "#295DA9" }}>+</button>
  //       </div>

  //       <motion.button
  //         disabled={isRupture}
  //         onClick={handleAddToCart}
  //         whileTap={!isRupture ? { scale: 0.96 } : {}}
  //         animate={{ backgroundColor: isRupture ? "#9ca3af" : added ? "#16a34a" : "#295DA9" }}
  //         transition={{ duration: 0.25 }}
  //         className="h-12 flex items-center justify-center rounded-full text-sm font-bold text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden"
  //         style={{ width: "70%" }}
  //       >
  //         <AnimatePresence mode="wait">
  //           <motion.span key={added ? "added" : "idle"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }} className="flex items-center gap-2">
  //             {isRupture ? "Indisponible" : added ? (
  //               <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>Ajouté au panier</>
  //             ) : `Ajouter (${qtyLabel})`}
  //           </motion.span>
  //         </AnimatePresence>
  //       </motion.button>

  //       <button onClick={() => setWished(w => !w)}
  //         className="h-12 w-12 flex items-center justify-center rounded-full border-2 transition-all cursor-pointer flex-shrink-0"
  //         style={{ borderColor: wished ? "#E8642A" : "#e5e7eb" }}>
  //         <HeartIcon filled={wished} />
  //       </button>
  //     </div>

  //     <div className="flex gap-3">
  //       {isPro ? (
  //         <>
  //           <button disabled={isRupture}
  //             className="h-12 flex items-center justify-center rounded-full border-2 border-[#295DA9] text-[#295DA9] text-sm font-bold transition-all cursor-pointer disabled:opacity-40 hover:bg-[#295DA9]/5"
  //             style={{ width: "40%" }}>Ajouter au devis</button>
  //           <a href={isRupture ? undefined : waLink} target={isRupture ? undefined : "_blank"} rel="noopener noreferrer"
  //             className={`h-12 flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold transition-all ${isRupture ? "cursor-not-allowed opacity-40" : "cursor-pointer hover:opacity-90"}`}
  //             style={{ width: "60%", backgroundColor: isRupture ? "#60b67fff" : "#25D366" }}>
  //             <WhatsAppIcon />Commander sur WhatsApp
  //           </a>
  //         </>
  //       ) : (
  //         <a href={isRupture ? undefined : waLink} target={isRupture ? undefined : "_blank"} rel="noopener noreferrer"
  //           className={`w-full h-12 flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold transition-all ${isRupture ? "cursor-not-allowed opacity-40" : "cursor-pointer hover:opacity-90"}`}
  //           style={{ backgroundColor: isRupture ? "#60b67fff" : "#25D366" }}>
  //           <WhatsAppIcon />Commander sur WhatsApp
  //         </a>
  //       )}
  //     </div>

  //     <div className="flex items-center gap-4 pt-1 flex-wrap">
  //       <div className="flex items-center gap-1.5">
  //         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
  //         <span className="text-xs text-gray-500 font-medium">Livraison rapide</span>
  //       </div>
  //       <div className="flex items-center gap-1.5">
  //         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
  //         <span className="text-xs text-gray-500 font-medium">Paiement CMI / Livraison</span>
  //       </div>
  //       <div className="flex items-center gap-1.5">
  //         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
  //         <span className="text-xs text-gray-500 font-medium">Produits certifiés</span>
  //       </div>
  //     </div>
  //   </div>
  // )


  return (
    <div className="min-h-screen bg-white">

      {/* ── DESKTOP ── */}
      <div className="hidden lg:block w-[90%] mx-auto pt-28 pb-16">
        <div className="flex items-center gap-2 mb-8">
          <Link href="/" className="text-[11px] text-gray-400 font-medium uppercase tracking-[0.18em] hover:text-black transition-colors">Accueil</Link>
          <span className="text-gray-300 text-[11px]">/</span>
          <Link href="/boutique" className="text-[11px] text-gray-400 font-medium uppercase tracking-[0.18em] hover:text-black transition-colors">Boutique</Link>
          <span className="text-gray-300 text-[11px]">/</span>
          <span className="text-[11px] text-[#295DA9] font-semibold uppercase tracking-[0.18em] truncate max-w-[200px]">{product.title}</span>
        </div>

        <div className="flex gap-10 xl:gap-14 items-start">
          <div className="w-[60%] flex flex-col gap-8">
            <div className="flex gap-4">
              <div className="flex flex-col gap-2.5 overflow-y-auto" style={{ width: "18%" }}>
                {product.images.map((img) => (
                  <button key={img.id} onClick={() => setSelectedImage(img.url)}
                    className="w-[50%] mx-[25%] flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer"
                    style={{ aspectRatio: "1/1", borderColor: selectedImage === img.url ? "#295DA9" : "transparent", outline: selectedImage === img.url ? "none" : "1px solid #f3f4f6" }}>
                    <img src={`${IMG_BASE}${img.url}`} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <div className="rounded-2xl overflow-hidden bg-[#F8F8F8] relative" style={{ width: "72%", aspectRatio: "1/1" }}>
                <AnimatePresence mode="wait">
                  <motion.img key={selectedImage} src={`${IMG_BASE}${selectedImage}`} alt={product.title}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
                    className="absolute inset-0 w-full h-full object-cover" />
                </AnimatePresence>
              </div>
            </div>

            <div>
              <div className="flex border-b border-gray-100 gap-1" style={{ scrollbarWidth: "none" }}>
                {tabs.map((t) => (
                  <button key={t.id} onClick={() => setActiveTab(t.id)}
                    className={`px-5 py-3 text-sm font-semibold whitespace-nowrap transition-all cursor-pointer border-b-2 -mb-px ${activeTab === t.id ? "border-[#295DA9] text-[#295DA9]" : "border-transparent text-gray-400 hover:text-gray-700"}`}>
                    {t.label}
                  </button>
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={activeTab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }} className="pt-6">
                  {activeTab === "description" && (
                    <div className="w-full">
                      {product.description
                        ? <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
                        : <p className="text-sm text-gray-400">Aucune description disponible.</p>}
                    </div>
                  )}
                  {activeTab === "caracteristiques" && (
                    <div className="w-full">
                      {characteristics.length > 0 ? (
                        <div className="rounded-xl border border-gray-100 overflow-hidden">
                          {characteristics.map(([key, value], i) => (
                            <div key={key} className={`flex items-center px-5 py-3.5 ${i % 2 === 0 ? "bg-gray-50" : "bg-white"} ${i > 0 ? "border-t border-gray-100" : ""}`}>
                              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider w-40 flex-shrink-0">{key}</p>
                              <p className="text-sm font-semibold text-gray-800">{value}</p>
                            </div>
                          ))}
                        </div>
                      ) : <p className="text-sm text-gray-400">Aucune caractéristique renseignée.</p>}
                    </div>
                  )}
                  {activeTab === "fiche" && (
                    product.ficheTechnique ? (
                      <div className="w-full">
                        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                          <div className="w-10 h-10 rounded-lg bg-[#295DA9]/10 flex items-center justify-center flex-shrink-0">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="1.8">
                              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14,2 14,8 20,8" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-800">Fiche technique</p>
                            <p className="text-xs text-gray-400 mt-0.5">Document PDF</p>
                          </div>
                          <a href={`${IMG_BASE}${product.ficheTechnique}`} target="_blank" rel="noopener noreferrer"
                            className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                            style={{ backgroundColor: "#295DA9" }}>Télécharger</a>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-16 gap-3">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.2">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14,2 14,8 20,8" />
                          <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
                        </svg>
                        <p className="text-sm text-gray-400">Fiche technique non disponible.</p>
                      </div>
                    )
                  )}
                  {activeTab === "avis" && (
                    <div className="space-y-6">
                      {reviews.length > 0 && (
                        <div className="flex items-center gap-5 p-5 bg-gray-50 rounded-2xl border border-gray-100">
                          <div className="text-center flex-shrink-0">
                            <p className="text-5xl font-bold text-black leading-none">{Math.round(avgRating * 10) / 10}</p>
                            <div className="flex items-center justify-center gap-0.5 mt-2">
                              {[1, 2, 3, 4, 5].map(s => (
                                <svg key={s} width="14" height="14" viewBox="0 0 24 24" fill="none">
                                  <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
                                    stroke="#111" fill={avgRating >= s ? "#111" : "none"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              ))}
                            </div>
                            <p className="text-xs text-gray-400 mt-1">{reviews.length} avis</p>
                          </div>
                          <div className="flex-1 space-y-1.5">
                            {[5, 4, 3, 2, 1].map(star => {
                              const count = reviews.filter(r => r.rating === star).length
                              const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0
                              return (
                                <div key={star} className="flex items-center gap-2">
                                  <span className="text-xs text-gray-400 w-3">{star}</span>
                                  <svg width="10" height="10" viewBox="0 0 24 24" fill="#111" stroke="#111" strokeWidth="1.5"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" /></svg>
                                  <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-black rounded-full transition-all" style={{ width: `${pct}%` }} />
                                  </div>
                                  <span className="text-xs text-gray-400 w-4 text-right">{count}</span>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {reviews.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 gap-3">
                          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.2">
                            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                          </svg>
                          <p className="text-sm text-gray-400">Aucun avis pour le moment.</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {reviews.map(review => {
                            const name = review.user.profile
                              ? `${review.user.profile.firstName} ${review.user.profile.lastName}`
                              : "Client"
                            return (
                              <div key={review.id} className="p-5 border border-gray-100 rounded-2xl space-y-3">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-[#295DA9]/10 flex items-center justify-center flex-shrink-0">
                                      <span className="text-xs font-bold text-[#295DA9]">{name[0].toUpperCase()}</span>
                                    </div>
                                    <div>
                                      <p className="text-sm font-bold text-black">{name}</p>
                                      <p className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-0.5 flex-shrink-0">
                                    {[1, 2, 3, 4, 5].map(s => (
                                      <svg key={s} width="13" height="13" viewBox="0 0 24 24" fill="none">
                                        <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
                                          stroke="#111" fill={review.rating >= s ? "#111" : "none"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    ))}
                                  </div>
                                </div>
                                <p className="text-sm text-gray-600 leading-relaxed">{review.message}</p>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="w-[40%] sticky top-24 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <StarRating rating={Math.round(avgRating)} count={reviews.length} />
              <StockBadge stock={selectedVariant.stock} isRupture={isRupture} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-black tracking-tight leading-tight overflow-hidden" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
              {product.title}
            </h1>

            <div className="flex items-end gap-3">
              <span className={`text-4xl font-bold leading-none ${isRupture ? "text-gray-400" : "text-black"}`}>
                {Math.round(displayPrice)} MAD
              </span>
              {hasDiscount && !isRupture && (
                <>
                  <span className="text-xl text-gray-400 line-through leading-none mb-0.5">
                    {strikethroughPrice} MAD
                  </span>
                  <span className="text-sm font-bold text-white bg-[#E8642A] px-2.5 py-1 rounded-full mb-0.5">
                    -{discountBadge}%
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{effectivelyPro ? "MOQ Pro" : "MOQ"}</span>
              <span className="text-sm font-semibold text-[#295DA9]">{moq} unité{moq > 1 ? "s" : ""}</span>
            </div>

            {activeVariants.length > 1 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Variante</p>
                <div className="flex flex-wrap gap-2">
                  {activeVariants.map((v) => (
                    <button key={v.id} onClick={() => handleVariantChange(v)} disabled={v.stock === 0}
                      className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all cursor-pointer ${selectedVariant.id === v.id ? "border-[#295DA9] bg-[#295DA9]/5 text-[#295DA9]" : v.stock === 0 ? "border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed" : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"}`}>
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {effectivelyPro && selectedVariant.pricingTiers.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tarifs dégressifs</p>
                <div className="rounded-xl border border-gray-100 overflow-hidden">
                  <div className="grid grid-cols-4 px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Qté min</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Qté max</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Prix pro</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Remise</p>
                  </div>
                  {selectedVariant.pricingTiers.map((tier, i) => {
                    const isActive = activeTier?.minQty === tier.minQty
                    const tierDiscountPct = (tier.discountPro != null && tier.discountPro > 0) ? tier.discountPro : null
                    const tierDisplayPrice = tierDiscountPct != null
                      ? Math.round(tier.pricePro * (1 - tierDiscountPct / 100))
                      : Math.round(tier.pricePro)
                    return (
                      <button key={i} onClick={() => !isRupture && setQty(tier.minQty)}
                        disabled={isRupture}
                        className={`w-full grid grid-cols-4 px-4 py-2.5 border-t border-gray-50 transition-colors text-left ${isRupture ? "cursor-not-allowed opacity-40" : isActive ? "bg-[#295DA9]/5 cursor-pointer" : "bg-white hover:bg-gray-50 cursor-pointer"}`}>
                        <p className={`text-xs font-semibold ${isRupture ? "text-gray-400" : isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tier.minQty}</p>
                        <p className={`text-xs font-semibold ${isRupture ? "text-gray-400" : isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tier.maxQty ?? "∞"}</p>
                        <p className={`text-xs font-bold ${isRupture ? "text-gray-400" : isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tierDisplayPrice} MAD</p>
                        <p className={`text-xs font-semibold ${isRupture ? "text-gray-400" : isActive ? "text-[#295DA9]" : "text-gray-400"}`}>
                          {tierDiscountPct != null ? `-${tierDiscountPct}%` : "—"}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2" style={{ width: "20%" }}>
                <button onClick={() => setQty(q => Math.max(moq, q - 1))} disabled={isRupture || qty <= moq}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-base font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex-shrink-0"
                  style={{ backgroundColor: "#295DA9" }}>−</button>
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{ backgroundColor: "rgba(41,93,169,0.12)", color: "#295DA9" }}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} disabled={isRupture || qty >= selectedVariant.stock}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-base font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex-shrink-0"
                  style={{ backgroundColor: "#295DA9" }}>+</button>
              </div>

              <motion.button
                disabled={isRupture}
                onClick={handleAddToCart}
                whileTap={!isRupture ? { scale: 0.96 } : {}}
                animate={{ backgroundColor: isRupture ? "#9ca3af" : added ? "#16a34a" : "#295DA9" }}
                transition={{ duration: 0.25 }}
                className="h-12 flex items-center justify-center rounded-full text-sm font-bold text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed overflow-hidden"
                style={{ width: "70%" }}
              >
                <AnimatePresence mode="wait">
                  <motion.span key={added ? "added" : "idle"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.15 }} className="flex items-center gap-2">
                    {isRupture ? "Indisponible" : added ? (
                      <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>Ajouté au panier</>
                    ) : `Ajouter (${qtyLabel})`}
                  </motion.span>
                </AnimatePresence>
              </motion.button>

              <button onClick={() => user && toggleWishlist(product.id)}
                disabled={!user}
                className="h-12 w-12 flex items-center justify-center rounded-full border-2 transition-all cursor-pointer flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ borderColor: wished ? "#E8642A" : "#e5e7eb" }}>
                <HeartIcon filled={wished} />
              </button>
            </div>

            <div className="flex gap-3">
              {isPro ? (
                <>
                  <button disabled={isRupture}
                    className="h-12 flex items-center justify-center rounded-full border-2 border-[#295DA9] text-[#295DA9] text-sm font-bold transition-all cursor-pointer disabled:opacity-40 hover:bg-[#295DA9]/5"
                    style={{ width: "40%" }}>Ajouter au devis</button>
                  <a href={isRupture ? undefined : waLink} target={isRupture ? undefined : "_blank"} rel="noopener noreferrer"
                    className={`h-12 flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold transition-all ${isRupture ? "cursor-not-allowed opacity-40" : "cursor-pointer hover:opacity-90"}`}
                    style={{ width: "60%", backgroundColor: isRupture ? "#9ca3af" : "#25D366" }}>
                    <WhatsAppIcon />Commander sur WhatsApp
                  </a>
                </>
              ) : (
                <a href={isRupture ? undefined : waLink} target={isRupture ? undefined : "_blank"} rel="noopener noreferrer"
                  className={`w-full h-12 flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold transition-all ${isRupture ? "cursor-not-allowed opacity-40" : "cursor-pointer hover:opacity-90"}`}
                  style={{ backgroundColor: isRupture ? "#9ca3af" : "#25D366" }}>
                  <WhatsAppIcon />Commander sur WhatsApp
                </a>
              )}
            </div>

            <div className="flex items-center gap-4 pt-1 flex-wrap">
              <div className="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                <span className="text-xs text-gray-500 font-medium">Livraison rapide</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
                <span className="text-xs text-gray-500 font-medium">Paiement CMI / Livraison</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                <span className="text-xs text-gray-500 font-medium">Produits certifiés</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── MOBILE ── */}
      <div className="lg:hidden">

        {/* Full bleed image */}
        <div className="relative w-full bg-white" style={{ aspectRatio: "1/1" }}>
          <AnimatePresence mode="wait">
            <motion.img key={selectedImage} src={`${IMG_BASE}${selectedImage}`} alt={product.title}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}
              className="w-full h-full object-cover" />
          </AnimatePresence>

          {/* Top row: back + wish — with margin top for status bar */}
          <div className="absolute top-16 left-0 right-0 flex items-center justify-between px-4">
            <Link href="/boutique"
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ backgroundColor: "rgba(0,0,0,0.25)", backdropFilter: "blur(6px)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            </Link>
            <button onClick={() => user && toggleWishlist(product.id)}
              disabled={!user}
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: "rgba(0,0,0,0.25)", backdropFilter: "blur(6px)" }}>
              <HeartIcon filled={wished} />
            </button>
          </div>

          {/* Discount badge */}
          {hasDiscount && !isRupture && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2">
              <span className="text-xs font-bold text-white bg-[#E8642A] px-2.5 py-1 rounded-full">
                -{discountBadge}%
              </span>
            </div>
          )}

          {/* Thumbnails — vertical strip on right, bg-white for PNGs */}
          {product.images.length > 1 && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col gap-2">
              {product.images.map((img) => (
                <button key={img.id} onClick={() => setSelectedImage(img.url)}
                  className="w-10 h-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer flex-shrink-0 bg-white"
                  style={{ borderColor: selectedImage === img.url ? "#295DA9" : "#e5e7eb", opacity: selectedImage === img.url ? 1 : 0.7 }}>
                  <img src={`${IMG_BASE}${img.url}`} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content — no border radius, flush under image */}
        <div className="bg-white px-4 pt-5 pb-50">

          {/* Title + price */}
          <h1 className="text-xl font-bold text-black tracking-tight leading-snug mb-1">{product.title}</h1>
          <div className="flex items-baseline gap-2 mb-4">
            <span className={`text-2xl font-black ${isRupture ? "text-gray-400" : "text-black"}`}>
              {Math.round(displayPrice)} MAD
            </span>
            {hasDiscount && !isRupture && (
              <span className="text-base text-gray-400 line-through">
                {strikethroughPrice} MAD
              </span>
            )}
          </div>

          {/* Stars + stock */}
          <div className="flex items-center justify-between mb-4">
            <StarRating rating={Math.round(avgRating)} count={reviews.length} />
            <StockBadge stock={selectedVariant.stock} isRupture={isRupture} />
          </div>

          {/* MOQ */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{effectivelyPro ? "MOQ Pro" : "MOQ"}</span>
            <span className="text-sm font-semibold text-[#295DA9]">{moq} unité{moq > 1 ? "s" : ""}</span>
          </div>


          {/* Variants */}
          {activeVariants.length > 1 && (
            <div className="mb-4 space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Variante</p>
              <div className="flex flex-wrap gap-2">
                {activeVariants.map((v) => (
                  <button key={v.id} onClick={() => handleVariantChange(v)} disabled={v.stock === 0}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border-2 transition-all cursor-pointer ${selectedVariant.id === v.id ? "border-[#295DA9] bg-[#295DA9]/5 text-[#295DA9]" : v.stock === 0 ? "border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed" : "border-gray-200 bg-white text-gray-700"}`}>
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Pro tiers */}
          {effectivelyPro && selectedVariant.pricingTiers.length > 0 && (
            <div className="mb-4 space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Tarifs dégressifs</p>
              <div className="rounded-xl border border-gray-100 overflow-hidden">
                <div className="grid grid-cols-4 px-4 py-2.5 bg-gray-50 border-b border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Qté min</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Qté max</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Prix pro</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">Remise</p>
                </div>
                {selectedVariant.pricingTiers.map((tier, i) => {
                  const isActive = activeTier?.minQty === tier.minQty
                  const tierDiscountPct = (tier.discountPro != null && tier.discountPro > 0) ? tier.discountPro : null
                  const tierDisplayPrice = tierDiscountPct != null
                    ? Math.round(tier.pricePro * (1 - tierDiscountPct / 100))
                    : Math.round(tier.pricePro)
                  return (
                    <button key={i} onClick={() => !isRupture && setQty(tier.minQty)}
                      disabled={isRupture}
                      className={`w-full grid grid-cols-4 px-4 py-2.5 border-t border-gray-50 transition-colors text-left ${isRupture ? "cursor-not-allowed opacity-40" : isActive ? "bg-[#295DA9]/5 cursor-pointer" : "bg-white hover:bg-gray-50 cursor-pointer"}`}>
                      <p className={`text-xs font-semibold ${isRupture ? "text-gray-400" : isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tier.minQty}</p>
                      <p className={`text-xs font-semibold ${isRupture ? "text-gray-400" : isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tier.maxQty ?? "∞"}</p>
                      <p className={`text-xs font-bold ${isRupture ? "text-gray-400" : isActive ? "text-[#295DA9]" : "text-gray-700"}`}>{tierDisplayPrice} MAD</p>
                      <p className={`text-xs font-semibold ${isRupture ? "text-gray-400" : isActive ? "text-[#295DA9]" : "text-gray-400"}`}>
                        {tierDiscountPct != null ? `-${tierDiscountPct}%` : "—"}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Tabs — 3 main tabs in a row, Avis alone below */}
          <div className="mt-5">
            <div className="flex border-b border-gray-100" style={{ scrollbarWidth: "none" }}>
              {(["description", "caracteristiques", "fiche"] as const).map((id) => {
                const label = id === "description" ? "Description" : id === "caracteristiques" ? "Caractéristiques" : "Fiche technique"
                return (
                  <button key={id} onClick={() => setActiveTab(id)}
                    className={`flex-1 py-2.5 text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer border-b-2 -mb-px text-center ${activeTab === id ? "border-[#295DA9] text-[#295DA9]" : "border-transparent text-gray-400"}`}>
                    {label}
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              {(activeTab === "description" || activeTab === "caracteristiques" || activeTab === "fiche") && (
                <motion.div key={activeTab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} className="pt-4">
                  {activeTab === "description" && (
                    product.description
                      ? <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
                      : <p className="text-sm text-gray-400">Aucune description disponible.</p>
                  )}
                  {activeTab === "caracteristiques" && (
                    characteristics.length > 0 ? (
                      <div className="rounded-xl border border-gray-100 overflow-hidden">
                        {characteristics.map(([key, value], i) => (
                          <div key={key} className={`flex items-center px-4 py-3 ${i % 2 === 0 ? "bg-gray-50" : "bg-white"} ${i > 0 ? "border-t border-gray-100" : ""}`}>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider w-32 flex-shrink-0">{key}</p>
                            <p className="text-sm font-semibold text-gray-800">{value}</p>
                          </div>
                        ))}
                      </div>
                    ) : <p className="text-sm text-gray-400">Aucune caractéristique renseignée.</p>
                  )}
                  {activeTab === "fiche" && (
                    product.ficheTechnique ? (
                      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="w-10 h-10 rounded-lg bg-[#295DA9]/10 flex items-center justify-center flex-shrink-0">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="1.8">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14,2 14,8 20,8" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800">Fiche technique</p>
                          <p className="text-xs text-gray-400 mt-0.5">Document PDF</p>
                        </div>
                        <a href={`${IMG_BASE}${product.ficheTechnique}`} target="_blank" rel="noopener noreferrer"
                          className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: "#295DA9" }}>Voir</a>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 py-4 text-center">Fiche technique non disponible.</p>
                    )
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Avis — separate row below */}
            {/* Avis — separate row below */}
            <div className="border-t border-gray-100 mt-4">
              <button onClick={() => setActiveTab("avis")}
                className={`w-full py-2.5 text-[11px] font-semibold transition-all cursor-pointer border-b-2 text-left px-1 ${activeTab === "avis" ? "border-[#295DA9] text-[#295DA9]" : "border-transparent text-gray-400"}`}>
                Avis ({reviews.length})
              </button>
              <AnimatePresence mode="wait">
                {activeTab === "avis" && (
                  <motion.div key="avis" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="space-y-4 pt-4">
                    {reviews.length > 0 && (
                      <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="text-center flex-shrink-0">
                          <p className="text-3xl font-bold text-black leading-none">{Math.round(avgRating * 10) / 10}</p>
                          <div className="flex items-center justify-center gap-0.5 mt-1.5">
                            {[1, 2, 3, 4, 5].map(s => (
                              <svg key={s} width="11" height="11" viewBox="0 0 24 24" fill="none">
                                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
                                  stroke="#111" fill={avgRating >= s ? "#111" : "none"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            ))}
                          </div>
                          <p className="text-[10px] text-gray-400 mt-0.5">{reviews.length} avis</p>
                        </div>
                        <div className="flex-1 space-y-1">
                          {[5, 4, 3, 2, 1].map(star => {
                            const count = reviews.filter(r => r.rating === star).length
                            const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0
                            return (
                              <div key={star} className="flex items-center gap-1.5">
                                <span className="text-[10px] text-gray-400 w-2">{star}</span>
                                <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                                  <div className="h-full bg-black rounded-full" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="text-[10px] text-gray-400 w-3 text-right">{count}</span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {reviews.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-2">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.2">
                          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                        </svg>
                        <p className="text-xs text-gray-400">Aucun avis pour le moment.</p>
                      </div>
                    ) : (
                      reviews.map(review => {
                        const name = review.user.profile
                          ? `${review.user.profile.firstName} ${review.user.profile.lastName}`
                          : "Client"
                        return (
                          <div key={review.id} className="p-4 border border-gray-100 rounded-xl space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-[#295DA9]/10 flex items-center justify-center flex-shrink-0">
                                  <span className="text-[10px] font-bold text-[#295DA9]">{name[0].toUpperCase()}</span>
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-black">{name}</p>
                                  <p className="text-[10px] text-gray-400">{new Date(review.createdAt).toLocaleDateString("fr-FR")}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3, 4, 5].map(s => (
                                  <svg key={s} width="11" height="11" viewBox="0 0 24 24" fill="none">
                                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
                                      stroke="#111" fill={review.rating >= s ? "#111" : "none"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                ))}
                              </div>
                            </div>
                            <p className="text-xs text-gray-600 leading-relaxed">{review.message}</p>
                          </div>
                        )
                      })
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Trust */}
          <div className="flex items-center gap-4 mt-6 flex-wrap">
            <div className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              <span className="text-xs text-gray-500">Livraison rapide</span>
            </div>
            <div className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
              <span className="text-xs text-gray-500">CMI / Livraison</span>
            </div>
            <div className="flex items-center gap-1.5">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              <span className="text-xs text-gray-500">Certifiés</span>
            </div>
          </div>
        </div>

        {/* Fixed bottom bar */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 px-4 pt-3 pb-20">
          {/* Qty + add row */}
          <div className="flex items-center gap-3 mb-2.5">
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => setQty(q => Math.max(moq, q - 1))} disabled={isRupture || qty <= moq}
                className="w-8 h-8 rounded-full flex items-center justify-center text-base font-bold text-white disabled:opacity-30 cursor-pointer"
                style={{ backgroundColor: "#295DA9" }}>−</button>
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                style={{ backgroundColor: "rgba(41,93,169,0.12)", color: "#295DA9" }}>{qty}</span>
              <button onClick={() => setQty(q => q + 1)} disabled={isRupture || qty >= selectedVariant.stock}
                className="w-8 h-8 rounded-full flex items-center justify-center text-base font-bold text-white disabled:opacity-30 cursor-pointer"
                style={{ backgroundColor: "#295DA9" }}>+</button>
            </div>

            <motion.button
              disabled={isRupture}
              onClick={handleAddToCart}
              whileTap={!isRupture ? { scale: 0.96 } : {}}
              animate={{ backgroundColor: isRupture ? "#9ca3af" : added ? "#16a34a" : "#295DA9" }}
              transition={{ duration: 0.25 }}
              className="flex-1 h-11 flex items-center justify-center rounded-full text-sm font-bold text-white cursor-pointer disabled:opacity-40 overflow-hidden"
            >
              <AnimatePresence mode="wait">
                <motion.span key={added ? "a" : "i"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.13 }} className="flex items-center gap-1.5">
                  {isRupture ? "Indisponible" : added ? (
                    <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>Ajouté</>
                  ) : `Ajouter (${qtyLabel})`}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>

          {/* WhatsApp / Devis row */}
          <div className="flex gap-2">
            {isPro ? (
              <>
                <button disabled={isRupture}
                  className="h-11 flex items-center justify-center rounded-full border-2 border-[#295DA9] text-[#295DA9] text-xs font-bold cursor-pointer disabled:opacity-40 px-4"
                  style={{ width: "40%" }}>
                  Devis
                </button>
                <a href={waLink} target="_blank" rel="noopener noreferrer"
                  className="h-11 flex items-center justify-center gap-1.5 rounded-full text-white text-xs font-bold"
                  style={{ width: "60%", backgroundColor: "#25D366" }}>
                  <WhatsAppIcon />
                  WhatsApp
                </a>
              </>
            ) : (
              <a href={waLink} target="_blank" rel="noopener noreferrer"
                className="w-full h-11 flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold"
                style={{ backgroundColor: "#25D366" }}>
                <WhatsAppIcon />
                Commander sur WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}