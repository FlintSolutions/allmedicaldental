/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { validateCart, type CartValidationItem } from "./actions"
import { createDevis } from "../mesdevis/actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

function getUnitPrice(item: CartValidationItem, qty: number, isPro: boolean): number {
  const stockBelowMoqPro = isPro && item.currentStock > 0 && item.currentStock < item.currentMoqPro
  const effectivelyPro = isPro && !stockBelowMoqPro
  if (effectivelyPro && item.currentPricingTiers.length > 0) {
    const sorted = [...item.currentPricingTiers].sort((a, b) => a.minQty - b.minQty)
    let activeTier = null
    for (const tier of sorted) { if (qty >= tier.minQty) activeTier = tier }
    const tierToUse = activeTier ?? sorted[0]
    const disc = (tierToUse as any).discountPro
    return disc ? tierToUse.pricePro * (1 - disc / 100) : tierToUse.pricePro
  }
  const disc = item.currentDiscountParticulier
  return disc != null ? item.currentPriceParticulier * (1 - disc / 100) : item.currentPriceParticulier
}

function getDiscountInfo(item: CartValidationItem, qty: number, isPro: boolean): { pct: number; isPro: boolean } | null {
  const stockBelowMoqPro = isPro && item.currentStock > 0 && item.currentStock < item.currentMoqPro
  const effectivelyPro = isPro && !stockBelowMoqPro
  if (effectivelyPro && item.currentPricingTiers.length > 0) {
    const sorted = [...item.currentPricingTiers].sort((a, b) => a.minQty - b.minQty)
    let activeTier = null
    for (const tier of sorted) { if (qty >= tier.minQty) activeTier = tier }
    const tierToUse = activeTier ?? sorted[0]
    const disc = (tierToUse as any).discountPro
    if (disc) return { pct: disc, isPro: true }
    return null
  }
  if (item.currentDiscountParticulier) return { pct: item.currentDiscountParticulier, isPro: false }
  return null
}

function StatusBadge({ status }: { status: CartValidationItem["status"] }) {
  if (status === "ok") return null
  const map = {
    out_of_stock: { label: "Rupture de stock", color: "#ef4444" },
    low_stock: { label: "Stock limité", color: "#f59e0b" },
    price_changed: { label: "Prix mis à jour", color: "#295DA9" },
    unavailable: { label: "Indisponible", color: "#9ca3af" },
  }
  const s = map[status]
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
      <span className="text-xs font-semibold" style={{ color: s.color }}>{s.label}</span>
    </div>
  )
}

function StockOk() {
  return (
    <div className="flex items-center gap-1.5">
      <svg width="13" height="13" viewBox="0 0 15 18" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.55691 6.01804L4.55524 6.01885L4.55274 6.02048L4.55691 6.01804ZM12.852 5.86587C12.7942 5.81103 12.7298 5.76322 12.6603 5.72346C12.5621 5.66701 12.4531 5.63082 12.34 5.61713C12.2269 5.60345 12.1121 5.61256 12.0028 5.64391C11.8934 5.67525 11.7918 5.72817 11.7042 5.79938C11.6167 5.87058 11.545 5.95858 11.4936 6.05791C11.2063 6.61017 10.8104 7.10179 10.3286 7.50474C10.4024 7.09911 10.4397 6.68797 10.4403 6.27599C10.4422 5.02288 10.1039 3.79167 9.45975 2.70784C8.81563 1.62401 7.88875 0.726311 6.77359 0.106231C6.65072 0.0380629 6.51212 0.00152321 6.37082 4.66032e-05C6.22952 -0.00143001 6.09015 0.032205 5.96582 0.0977897C5.84149 0.163374 5.73629 0.258755 5.66009 0.374964C5.58389 0.491173 5.53921 0.624394 5.53025 0.762104C5.48345 1.53358 5.27682 2.28776 4.92288 2.979C4.56894 3.67023 4.07503 4.28415 3.47107 4.7836L3.2794 4.93577C2.64729 5.35083 2.08788 5.86273 1.62273 6.45176C0.899619 7.34127 0.398712 8.38307 0.159733 9.49453C-0.079246 10.606 -0.0497219 11.7565 0.245964 12.8549C0.541649 13.9533 1.09536 14.9693 1.86318 15.8223C2.63101 16.6753 3.59182 17.3419 4.66941 17.7692C4.79592 17.8195 4.93316 17.8387 5.06903 17.825C5.20491 17.8113 5.35526 17.7652 5.44861 17.6908C5.56196 17.6164 5.65483 17.5159 5.71905 17.3981C5.78328 17.2804 5.81688 17.1491 5.81691 17.0157C5.81689 16.9295 5.80283 16.8438 5.77525 16.7618C5.58924 16.0774 5.53555 15.3652 5.61691 14.6616C6.40544 16.1139 7.6714 17.265 9.2111 17.9295C9.39899 18.0113 9.61122 18.0223 9.80693 17.9605C11.0232 17.5771 12.1188 16.8964 12.9898 15.9831C13.8608 15.0698 14.4781 13.9542 14.7833 12.7423C15.0884 11.5304 15.0711 10.2625 14.7331 9.05892C14.395 7.85538 13.7475 6.75622 12.852 5.86587Z" fill="#E8642A" />
      </svg>
      <span className="text-xs font-semibold text-[#E8642A]">En stock</span>
    </div>
  )
}

function WhatsAppIcon({ size = 18, color = "white" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.122.554 4.112 1.523 5.84L.057 23.428a.5.5 0 00.611.617l5.757-1.505A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.698-.513-5.236-1.406l-.374-.218-3.878 1.013 1.037-3.788-.232-.384A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
    </svg>
  )
}

export default function CartClient({ whatsapp, shippingThreshold }: { whatsapp: string; shippingThreshold: number }) {
  const { items, removeItem, updateQty, clearCart, hydrated } = useCart()
  const { isPro } = useAuth()
  const router = useRouter()
  const [validated, setValidated] = useState<CartValidationItem[] | null>(null)
  const [initialLoading, setInitialLoading] = useState(true)
  const [quantities, setQuantities] = useState<Record<number, number>>({})
  const [generatingDevis, setGeneratingDevis] = useState(false)
  const [devisError, setDevisError] = useState<string | null>(null)
  const hasValidated = useRef(false)


  useEffect(() => {
    const q: Record<number, number> = {}
    items.forEach(i => { q[i.variantId] = i.qty })
    setQuantities(q)
  }, [items])

  const runValidation = useCallback(async (currentItems: typeof items) => {
    if (currentItems.length === 0) { setValidated([]); setInitialLoading(false); return }
    try {
      const [result] = await Promise.all([
        validateCart(currentItems.map(i => ({ variantId: i.variantId, productId: i.productId, qty: i.qty, priceParticulier: i.priceParticulier }))),
        new Promise(r => setTimeout(r, 500)),
      ])
      result.forEach(r => {
        if (r.status === "low_stock" && r.adjustedQty !== r.requestedQty) {
          updateQty(r.variantId, r.adjustedQty)
          setQuantities(prev => ({ ...prev, [r.variantId]: r.adjustedQty }))
        }
      })
      setValidated(result)
    } catch {
      setValidated(null)
    } finally {
      setInitialLoading(false)
    }
  }, [updateQty])

  useEffect(() => {
    if (!hydrated) return
    if (hasValidated.current) return
    hasValidated.current = true
    runValidation(items)
  }, [hydrated, items, runValidation])

  const handleQtyChange = (variantId: number, newQty: number, maxStock: number, moq: number) => {
    const clamped = Math.min(Math.max(moq, newQty), maxStock)
    setQuantities(prev => ({ ...prev, [variantId]: clamped }))
    updateQty(variantId, clamped)
  }

  const handleRemoveItem = (variantId: number) => {
    removeItem(variantId)
    setValidated(prev => prev ? prev.filter(v => v.variantId !== variantId) : null)
    setQuantities(prev => { const next = { ...prev }; delete next[variantId]; return next })
  }

  const handleGenerateDevis = async () => {
    if (!availableItems || availableItems.length === 0) return
    setGeneratingDevis(true)
    setDevisError(null)
    const snapshot = availableItems.map(v => ({ variantId: v.variantId, qty: quantities[v.variantId] ?? v.adjustedQty }))
    const result = await createDevis(snapshot)
    if (result.success) { router.push("/mesdevis") } else { setDevisError(result.error ?? "Erreur lors de la génération du devis"); setGeneratingDevis(false) }
  }

  const displayList = validated ?? items.map(i => ({
    variantId: i.variantId, productId: i.productId, slug: i.slug, title: i.title, variantLabel: i.variantLabel,
    imageUrl: i.imageUrl, requestedQty: i.qty, currentStock: i.stock, currentPriceParticulier: i.priceParticulier,
    currentDiscountParticulier: i.discountParticulier, currentMoqParticulier: i.moqParticulier, currentMoqPro: i.moqPro,
    currentPricingTiers: i.pricingTiers.map(t => ({ ...t, discountPro: (t as any).discountPro ?? null })),
    status: "ok" as const, adjustedQty: i.qty,
  }))

  const availableItems = displayList.filter(v => v.status !== "out_of_stock" && v.status !== "unavailable")
  const total = availableItems.reduce((sum, v) => {
    const qty = quantities[v.variantId] ?? v.adjustedQty
    return sum + getUnitPrice(v, qty, isPro) * qty
  }, 0)

  const hasIssues = displayList.some(v => v.status !== "ok")
  const allUnavailable = validated !== null && validated.length > 0 && availableItems.length === 0
  const remaining = Math.max(shippingThreshold - total, 0)
  const progress = Math.min((total / shippingThreshold) * 100, 100)
  const reached = total >= shippingThreshold

  const waMessage = `Bonjour, je souhaite commander :\n${availableItems.map(v => {
    const qty = quantities[v.variantId] ?? v.adjustedQty
    return `- ${v.title}${v.variantLabel !== "Standard" ? ` (${v.variantLabel})` : ""} × ${qty}`
  }).join("\n")}\nSous-total HT : ${Math.round(total)} MAD\nTVA (20%) : ${Math.round(total * 0.2)} MAD\nTotal TTC : ${Math.round(total * 1.2)} MAD`
  const waNumber = whatsapp.replace(/\D/g, "")
  const waLink = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}` : "#"

  if (!hydrated || initialLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="hidden lg:block w-[90%] mx-auto pt-28 pb-16">
          <div className="flex gap-[2%] items-start">
            <div className="w-[70%] space-y-4">
              <div className="h-12 bg-gray-100 rounded-lg w-56 animate-pulse" />
              <div className="h-1.5 bg-gray-100 rounded-full w-2/5 animate-pulse" />
              {[1, 2, 3].map(i => (
                <div key={i} className="flex gap-4 py-6 border-b border-gray-100 animate-pulse">
                  <div className="w-28 h-28 rounded-xl bg-gray-100 flex-shrink-0" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-4 bg-gray-100 rounded-lg w-2/3" />
                    <div className="h-3 bg-gray-100 rounded-lg w-1/3" />
                  </div>
                  <div className="h-6 bg-gray-100 rounded-lg w-24" />
                </div>
              ))}
            </div>
            <div className="w-[28%] space-y-4 animate-pulse">
              <div className="h-12 bg-gray-100 rounded-lg w-40" />
              <div className="h-px bg-gray-100" />
              <div className="space-y-3">
                <div className="h-3 bg-gray-100 rounded-lg w-full" />
                <div className="h-3 bg-gray-100 rounded-lg w-4/5" />
              </div>
              <div className="h-px bg-gray-100" />
              <div className="h-6 bg-gray-100 rounded-lg w-full" />
              <div className="h-12 bg-gray-100 rounded-full w-full" />
            </div>
          </div>
        </div>
        <div className="lg:hidden px-4 pt-20 space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex gap-3 p-3.5 bg-white rounded-2xl border border-gray-100 animate-pulse">
              <div className="w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 bg-gray-100 rounded-lg w-3/4" />
                <div className="h-3 bg-gray-100 rounded-lg w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-5 px-4">
        <div className="w-20 h-20 rounded-2xl  flex items-center justify-center">
          <svg  height="50" viewBox="0 0 20 23" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M11.097 22.1933C11.5112 22.1933 11.847 21.8575 11.847 21.4433C11.847 21.0291 11.5112 20.6933 11.097 20.6933V21.4433V22.1933ZM1.81056 20.3827L2.34089 19.8524H2.34089L1.81056 20.3827ZM16.5552 12.131C16.5552 12.5452 16.8909 12.881 17.3052 12.881C17.7194 12.881 18.0552 12.5452 18.0552 12.131H17.3052H16.5552ZM12.4162 8.51023C12.4162 8.92444 12.752 9.26023 13.1662 9.26023C13.5804 9.26023 13.9162 8.92444 13.9162 8.51023H13.1662H12.4162ZM4.1386 8.51023C4.1386 8.92444 4.47438 9.26023 4.8886 9.26023C5.30281 9.26023 5.6386 8.92444 5.6386 8.51023H4.8886H4.1386ZM13.2197 19.6817C12.9268 19.9746 12.9268 20.4495 13.2197 20.7424C13.5126 21.0353 13.9874 21.0353 14.2803 20.7424L13.75 20.212L13.2197 19.6817ZM18.7424 16.2804C19.0352 15.9875 19.0352 15.5126 18.7424 15.2197C18.4495 14.9268 17.9746 14.9268 17.6817 15.2197L18.212 15.75L18.7424 16.2804ZM14.341 15.2197C14.0481 14.9268 13.5732 14.9268 13.2803 15.2197C12.9874 15.5126 12.9874 15.9874 13.2803 16.2803L13.8107 15.75L14.341 15.2197ZM17.7424 20.7424C18.0352 21.0352 18.5101 21.0352 18.803 20.7424C19.0959 20.4495 19.0959 19.9746 18.803 19.6817L18.2727 20.212L17.7424 20.7424ZM11.097 21.4433V20.6933H7.99288V21.4433V22.1933H11.097V21.4433ZM7.99288 21.4433V20.6933C6.26443 20.6933 5.04353 20.6917 4.11892 20.5674C3.21586 20.446 2.70858 20.2201 2.34089 19.8524L1.81056 20.3827L1.28023 20.9131C1.97311 21.606 2.84974 21.9103 3.91908 22.0541C4.96685 22.1949 6.30683 22.1933 7.99288 22.1933V21.4433ZM1.81056 20.3827L2.34089 19.8524C1.97321 19.4847 1.74728 18.9774 1.62588 18.0744C1.50159 17.1498 1.5 15.9289 1.5 14.2004H0.75H0C0 15.8865 -0.00159234 17.2265 0.139257 18.2742C0.283003 19.3436 0.587356 20.2202 1.28023 20.9131L1.81056 20.3827ZM0.75 14.2004H1.5V10.0616H0.75H0V14.2004H0.75ZM0.75 10.0616H1.5C1.5 9.0647 1.50159 8.39276 1.5691 7.89099C1.63368 7.41094 1.74596 7.20021 1.88666 7.05951L1.35633 6.52918L0.826002 5.99885C0.360369 6.46449 0.169491 7.04426 0.0824874 7.691C-0.0015949 8.31602 0 9.10714 0 10.0616H0.75ZM1.35633 6.52918L1.88666 7.05951C2.02736 6.91881 2.23809 6.80653 2.71814 6.74195C3.2199 6.67445 3.89185 6.67285 4.88879 6.67285V5.92285V5.17285C3.93429 5.17285 3.14317 5.17126 2.51815 5.25534C1.87141 5.34234 1.29164 5.53322 0.826002 5.99885L1.35633 6.52918ZM4.88879 5.92285V6.67285H13.1664V5.92285V5.17285H4.88879V5.92285ZM13.1664 5.92285V6.67285C14.1633 6.67285 14.8352 6.67445 15.337 6.74195C15.8171 6.80653 16.0278 6.91881 16.1685 7.05951L16.6988 6.52918L17.2292 5.99885C16.7635 5.53322 16.1837 5.34234 15.537 5.25534C14.912 5.17126 14.1209 5.17285 13.1664 5.17285V5.92285ZM16.6988 6.52918L16.1685 7.05951C16.3092 7.20021 16.4215 7.41094 16.4861 7.89099C16.5536 8.39276 16.5552 9.0647 16.5552 10.0616H17.3052H18.0552C18.0552 9.10714 18.0567 8.31602 17.9727 7.691C17.8857 7.04426 17.6948 6.46449 17.2292 5.99885L16.6988 6.52918ZM17.3052 10.0616H16.5552V12.131H17.3052H18.0552V10.0616H17.3052ZM13.1662 8.51023H13.9162C13.9162 6.40543 13.431 4.34409 12.6197 2.78403C11.8336 1.2725 10.6053 0 9.02739 0V0.75V1.5C9.73611 1.5 10.5772 2.10755 11.2889 3.47609C11.9753 4.79612 12.4162 6.61489 12.4162 8.51023H13.1662ZM9.02739 0.75V0C7.44943 0 6.22112 1.2725 5.43508 2.78403C4.62381 4.34409 4.1386 6.40543 4.1386 8.51023H4.8886H5.6386C5.6386 6.61489 6.07944 4.79612 6.76589 3.47609C7.47757 2.10755 8.31867 1.5 9.02739 1.5V0.75ZM13.75 20.212L14.2803 20.7424L16.5417 18.481L16.0114 17.9507L15.481 17.4204L13.2197 19.6817L13.75 20.212ZM16.0114 17.9507L16.5417 18.481L18.7424 16.2804L18.212 15.75L17.6817 15.2197L15.481 17.4204L16.0114 17.9507ZM13.8107 15.75L13.2803 16.2803L15.481 18.481L16.0114 17.9507L16.5417 17.4204L14.341 15.2197L13.8107 15.75ZM16.0114 17.9507L15.481 18.481L17.7424 20.7424L18.2727 20.212L18.803 19.6817L16.5417 17.4204L16.0114 17.9507Z" fill="#295DA9" />
          </svg>

        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-black">Votre panier est vide</p>
          <p className="text-sm text-gray-400 mt-1">Explorez notre boutique pour trouver des produits</p>
        </div>
        <Link href="/boutique" className="px-8 py-3 rounded-full text-sm font-bold text-white hover:opacity-90 transition-opacity" style={{ backgroundColor: "#295DA9" }}>
          Voir la boutique
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">

      <div className="hidden lg:flex w-[90%] mx-auto pt-28 pb-16 gap-[2%] items-start">

        <div className="w-[70%] flex flex-col pt-6">

          <div className="pb-6 border-b border-black" style={{ height: isPro ? "60px" : "150px" }}>
            <div className="flex items-center gap-3 mb-5">
              <h1 className="text-4xl font-headline font-bold text-black tracking-tight">Mon panier</h1>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full self-center" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>
                {items.length} article{items.length > 1 ? "s" : ""}
              </span>
            </div>

            {!isPro && (
              <div className="w-[31.5%]">
                <p className="text-xs text-gray-500 font-medium mb-1.5">
                  {reached ? " Livraison offerte !" : <>Plus que <span className="font-bold text-black">{Math.round(remaining)} MAD</span> avant la livraison offerte</>}
                </p>
                <div className="h-1.5 rounded-full overflow-hidden bg-gray-200">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="h-full rounded-full bg-[#295DA9]"
                  />
                </div>
                <p className="text-[11px] text-gray-400 font-medium text-right mt-1">{Math.round(total)} / {shippingThreshold} MAD HT</p>
              </div>
            )}

            <AnimatePresence>
              {hasIssues && validated && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-3 p-3.5 bg-amber-50 border border-amber-100 rounded-xl mt-4">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0 mt-0.5">
                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                  <p className="text-xs text-amber-700 font-medium">Certains produits ont été mis à jour avec les informations actuelles.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col">
            {displayList.map((v) => {
              const qty = quantities[v.variantId] ?? v.adjustedQty
              const moq = isPro ? v.currentMoqPro : v.currentMoqParticulier
              const unitPrice = getUnitPrice(v, qty, isPro)
              const lineTotal = unitPrice * qty
              const isUnavailable = v.status === "out_of_stock" || v.status === "unavailable"
              const discount = getDiscountInfo(v, qty, isPro)
              const originalPrice = v.currentPriceParticulier

              return (
                <motion.div key={v.variantId} layout initial={{ opacity: 0 }} animate={{ opacity: isUnavailable ? 0.45 : 1 }} exit={{ opacity: 0, height: 0 }}
                  className="flex gap-5 py-6 border-b border-black items-center">
                  <div className="h-28 w-28 rounded-xl overflow-hidden flex-shrink-0 relative"
                    style={{ backgroundImage: "url('/productbg.png')", backgroundSize: "cover", backgroundPosition: "center" }}>
                    {v.imageUrl && (
                      <img src={`${IMG_BASE}${v.imageUrl}`} alt={v.title} className="absolute inset-0 w-full h-full object-cover" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <Link href={`/boutique/${v.slug}`}>
                      <p className="text-base font-headline font-bold text-black truncate hover:text-[#295DA9] transition-colors">{v.title}</p>
                    </Link>
                    {v.variantLabel !== "Standard" && <p className="text-xs text-gray-400">{v.variantLabel}</p>}

                    {discount && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full w-fit" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>
                        {discount.isPro ? `Pro -${discount.pct}%` : `-${discount.pct}%`}
                      </span>
                    )}

                    <div className="flex items-center gap-8">
                      {v.status === "ok" ? <StockOk /> : <StatusBadge status={v.status} />}
                      <button onClick={() => handleRemoveItem(v.variantId)} className="flex items-center gap-1.5 cursor-pointer group">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round" className="group-hover:stroke-red-400 transition-colors">
                          <polyline points="3,6 5,6 21,6" /><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6" />
                          <path d="M10,11v6" /><path d="M14,11v6" /><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6" />
                        </svg>
                        <span className="text-xs font-semibold text-[#295DA9] group-hover:text-red-400 transition-colors">Retirer</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 flex-shrink-0">
                    <div className="text-right">
                      <div className="flex items-end gap-1">
                        <span className="text-2xl font-bold text-black leading-none">{Math.round(lineTotal)}</span>
                        <span className="text-sm font-light text-gray-400 mb-0.5">MAD</span>
                      </div>
                      {discount && (
                        <p className="text-xs text-gray-400 line-through">{Math.round(originalPrice * qty)} MAD</p>
                      )}
                    </div>
                    {!isUnavailable && (
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleQtyChange(v.variantId, qty - 1, v.currentStock, moq)} disabled={qty <= moq}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          style={{ backgroundColor: "#295DA9" }}>−</button>
                        <span className="w-10 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                          style={{ backgroundColor: "rgba(41,93,169,0.1)", color: "#295DA9" }}>{qty}</span>
                        <button onClick={() => handleQtyChange(v.variantId, qty + 1, v.currentStock, moq)} disabled={qty >= v.currentStock}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          style={{ backgroundColor: "#295DA9" }}>+</button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        <div className="w-[28%] flex flex-col sticky top-34">

          <div className="pb-6 border-b border-black flex items-end " style={{ height: isPro ? "60px" : "150px" }}>
            <h2 className="text-4xl font-headline font-bold text-black tracking-tight">Récapitulatif</h2>
          </div>
          <div className="pt-5 flex flex-col gap-4">


            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Sous-total HT</span>
              <span className="text-sm font-semibold text-gray-700">{Math.round(total)} MAD</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">TVA (20%)</span>
              <span className="text-sm font-semibold text-gray-700">{Math.round(total * 0.2)} MAD</span>
            </div>
            <div className="h-px bg-black" />
            <div className="flex items-center justify-between">
              <span className="text-base font-bold text-black">Total TTC</span>
              <div className="flex items-end gap-1">
                <span className="text-2xl font-bold text-black leading-none">{Math.round(total * 1.2)}</span>
                <span className="text-sm font-light text-gray-400 mb-0.5">MAD</span>
              </div>
            </div>
            <p className="text-xs text-gray-400">Livraison calculée à la commande. Paiement à la livraison ou via CMI.</p>

            {allUnavailable ? (
              <div className="w-full py-3 rounded-full bg-gray-100 text-gray-400 text-sm font-bold text-center">
                Aucun article disponible
              </div>
            ) : (
              <div className="space-y-2.5">
                <Link href="/checkout"
                  className="flex w-full items-center justify-center gap-2 py-3 rounded-full text-white text-sm font-bold hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: "#295DA9" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                  Passer la commande
                </Link>
                <a href={waLink} target="_blank" rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 py-3 rounded-full text-sm font-bold border border-black text-black hover:bg-gray-50 transition-colors">
                  <WhatsAppIcon color="black" />
                  Commander sur WhatsApp
                </a>
                {isPro && (
                  <>
                    <button onClick={handleGenerateDevis} disabled={allUnavailable || generatingDevis}
                      className="w-full py-3 rounded-full flex items-center justify-center gap-2 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      style={{ backgroundColor: "#F0F0F0", color: "#111" }}>
                      {generatingDevis ? (
                        <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>Génération...</>
                      ) : (
                        <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14,2 14,8 20,8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>Générer un devis PDF</>
                      )}
                    </button>
                    {devisError && <p className="text-xs text-red-500 text-center">{devisError}</p>}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="lg:hidden min-h-screen">
        <div className="bg-white border-b border-black px-4 pt-16 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-headline font-bold text-black">Mon panier</h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>
                {items.length} article{items.length > 1 ? "s" : ""}
              </span>
            </div>
          </div>
          {!isPro && (
            <div className="mt-3 w-[60%]">
              <p className="text-[11px] text-gray-500 font-medium mb-1">
                {reached ? " Livraison offerte !" : <>Plus que <span className="font-bold text-black">{Math.round(remaining)} MAD</span> avant la livraison offerte</>}
              </p>
              <div className="h-1 rounded-full overflow-hidden bg-gray-200">
                <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.6, ease: "easeOut" }} className="h-full rounded-full bg-[#295DA9]" />
              </div>
              <p className="text-[10px] text-gray-400 text-right mt-0.5">{Math.round(total)} / {shippingThreshold} MAD HT</p>
            </div>
          )}
        </div>

        <AnimatePresence>
          {hasIssues && validated && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-start gap-2.5 mx-4 mt-3 p-3 bg-amber-50 border border-amber-100 rounded-xl">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0 mt-0.5">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <p className="text-xs text-amber-700 font-medium">Certains produits ont été mis à jour.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="px-4 mt-3 space-y-0 pb-10">
          {displayList.map((v) => {
            const qty = quantities[v.variantId] ?? v.adjustedQty
            const moq = isPro ? v.currentMoqPro : v.currentMoqParticulier
            const unitPrice = getUnitPrice(v, qty, isPro)
            const lineTotal = unitPrice * qty
            const isUnavailable = v.status === "out_of_stock" || v.status === "unavailable"
            const discount = getDiscountInfo(v, qty, isPro)

            return (
              <motion.div key={v.variantId} layout initial={{ opacity: 0 }} animate={{ opacity: isUnavailable ? 0.45 : 1 }} exit={{ opacity: 0, height: 0 }}
                className="flex gap-3 py-4 border-b border-black">
                <div className="h-20 w-20 rounded-xl overflow-hidden flex-shrink-0 relative"
                  style={{ backgroundImage: "url('/productbg.png')", backgroundSize: "cover", backgroundPosition: "center" }}>
                  {v.imageUrl && <img src={`${IMG_BASE}${v.imageUrl}`} alt={v.title} className="absolute inset-0 w-full h-full object-cover" />}
                </div>

                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <div className="flex items-start justify-between gap-1">
                    <p className="text-sm font-headline font-bold text-black truncate flex-1">{v.title}</p>
                    <button onClick={() => handleRemoveItem(v.variantId)} className="flex-shrink-0 flex items-center gap-1 cursor-pointer group">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round" className="group-hover:stroke-red-400 transition-colors">
                        <polyline points="3,6 5,6 21,6" /><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6" />
                        <path d="M10,11v6" /><path d="M14,11v6" /><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6" />
                      </svg>
                      <span className="text-[11px] font-semibold text-[#295DA9] group-hover:text-red-400 transition-colors">Retirer</span>
                    </button>
                  </div>
                  {v.variantLabel !== "Standard" && <p className="text-[11px] text-gray-400">{v.variantLabel}</p>}
                  {discount && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full w-fit" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>
                      {discount.isPro ? `Pro -${discount.pct}%` : `-${discount.pct}%`}
                    </span>
                  )}
                  {v.status === "ok" ? <StockOk /> : <StatusBadge status={v.status} />}

                  <div className="flex items-center justify-between mt-1">
                    {!isUnavailable ? (
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => handleQtyChange(v.variantId, qty - 1, v.currentStock, moq)} disabled={qty <= moq}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white disabled:opacity-30 cursor-pointer"
                          style={{ backgroundColor: "#295DA9" }}>−</button>
                        <span className="w-8 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                          style={{ backgroundColor: "rgba(41,93,169,0.1)", color: "#295DA9" }}>{qty}</span>
                        <button onClick={() => handleQtyChange(v.variantId, qty + 1, v.currentStock, moq)} disabled={qty >= v.currentStock}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white disabled:opacity-30 cursor-pointer"
                          style={{ backgroundColor: "#295DA9" }}>+</button>
                      </div>
                    ) : <span className="text-xs text-gray-400">Indisponible</span>}
                    <div className="text-right">
                      <div className="flex items-end gap-0.5">
                        <span className="text-base font-bold text-black leading-none">{Math.round(lineTotal)}</span>
                        <span className="text-xs font-light text-gray-400 mb-0.5">MAD</span>
                      </div>
                      {discount && <p className="text-[10px] text-gray-400 line-through">{Math.round(v.currentPriceParticulier * qty)} MAD</p>}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-black px-4 pt-4 pb-20 shadow-[0_-8px_32px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-gray-400">Sous-total HT : {Math.round(total)} MAD</span>
              <span className="text-xs text-gray-400">TVA (20%) : {Math.round(total * 0.2)} MAD</span>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total TTC</p>
              <div className="relative inline-flex items-end justify-end">
                <span className="text-xl font-bold text-black leading-none">{Math.round(total * 1.2)}</span>
                <span className="text-[10px] font-light text-gray-400 leading-none ml-1 mb-0.5">MAD</span>
              </div>
            </div>
          </div>

          {allUnavailable ? (
            <div className="w-full py-3.5 rounded-full bg-gray-100 text-gray-400 text-sm font-bold text-center">Aucun article disponible</div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2">
                <Link href="/checkout"
                  className="flex-1 h-11 flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: "#295DA9" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round">
                    <rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" />
                  </svg>
                  Commander
                </Link>
                <a href={waLink} target="_blank" rel="noopener noreferrer"
                  className="w-11 h-11 flex items-center justify-center rounded-full border border-black flex-shrink-0 hover:bg-gray-50">
                  <WhatsAppIcon color="black" size={18} />
                </a>
                {isPro && (
                  <button onClick={handleGenerateDevis} disabled={allUnavailable || generatingDevis}
                    className="w-11 h-11 flex items-center justify-center rounded-full flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ backgroundColor: "#F0F0F0" }} title="Générer un devis PDF">
                    {generatingDevis ? (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>
                    ) : (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="1.8" strokeLinecap="round">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14,2 14,8 20,8" />
                        <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
                      </svg>
                    )}
                  </button>
                )}
              </div>
              {devisError && <p className="text-[11px] text-red-500 text-center">{devisError}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}