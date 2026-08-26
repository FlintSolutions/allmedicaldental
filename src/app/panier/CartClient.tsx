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
    for (const tier of sorted) {
      if (qty >= tier.minQty) activeTier = tier
    }
    const tierToUse = activeTier ?? sorted[0]
    const disc = (tierToUse as any).discountPro
    return disc ? tierToUse.pricePro * (1 - disc / 100) : tierToUse.pricePro
  }

  const disc = item.currentDiscountParticulier
  return disc != null ? item.currentPriceParticulier * (1 - disc / 100) : item.currentPriceParticulier
}

function PricingInfo({ item, qty, isPro }: { item: CartValidationItem; qty: number; isPro: boolean }) {
  const stockBelowMoqPro = isPro && item.currentStock > 0 && item.currentStock < item.currentMoqPro
  const effectivelyPro = isPro && !stockBelowMoqPro

  if (effectivelyPro && item.currentPricingTiers.length > 0) {
    const sorted = [...item.currentPricingTiers].sort((a, b) => a.minQty - b.minQty)
    let activeTier = null
    for (const tier of sorted) {
      if (qty >= tier.minQty) activeTier = tier
    }
    const tierToUse = activeTier ?? sorted[0]
    const disc = (tierToUse as any).discountPro
    if (!disc) return null
    return (
      <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 mt-1.5">
        -{disc}% remise pro
      </span>
    )
  }

  if (item.currentDiscountParticulier) {
    return (
      <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 mt-1.5">
        -{item.currentDiscountParticulier}% remise
      </span>
    )
  }

  return null
}

function StatusBadge({ status }: { status: CartValidationItem["status"] }) {
  if (status === "ok") return null
  const map = {
    out_of_stock: { label: "Rupture de stock", cls: "bg-red-50 text-red-600 border-red-100" },
    low_stock: { label: "Stock limité", cls: "bg-amber-50 text-amber-600 border-amber-100" },
    price_changed: { label: "Prix mis à jour", cls: "bg-blue-50 text-blue-600 border-blue-100" },
    unavailable: { label: "Produit indisponible", cls: "bg-gray-50 text-gray-500 border-gray-100" },
  }
  const s = map[status]
  return (
    <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border ${s.cls}`}>
      {s.label}
    </span>
  )
}

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="white">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.122.554 4.112 1.523 5.84L.057 23.428a.5.5 0 00.611.617l5.757-1.505A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.698-.513-5.236-1.406l-.374-.218-3.878 1.013 1.037-3.788-.232-.384A9.944 9.944 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
    </svg>
  )
}

function FreeShippingBar({ total, threshold }: { total: number; threshold: number }) {
  const progress = Math.min((total / threshold) * 100, 100)
  const remaining = Math.max(threshold - total, 0)
  const reached = total >= threshold
  return (
    <div className={`px-4 py-3 rounded-2xl space-y-2 border ${reached ? "bg-emerald-50 border-emerald-100" : "bg-[#295DA9]/5 border-[#295DA9]/10"}`}>
      <div className="flex items-center justify-between">
        <p className={`text-xs font-semibold ${reached ? "text-emerald-700" : "text-[#295DA9]"}`}>
          {reached
            ? "🎉 Livraison offerte !"
            : <><span className="font-bold">{Math.round(remaining)} MAD</span> pour la livraison offerte</>
          }
        </p>
        <p className={`text-[10px] font-medium ${reached ? "text-emerald-500" : "text-[#295DA9]/60"}`}>dès {threshold} MAD</p>
      </div>
      <div className={`h-1.5 rounded-full overflow-hidden ${reached ? "bg-emerald-100" : "bg-[#295DA9]/15"}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: reached ? "#16a34a" : "#295DA9" }}
        />
      </div>
    </div>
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
        validateCart(
          currentItems.map(i => ({
            variantId: i.variantId,
            productId: i.productId,
            qty: i.qty,
            priceParticulier: i.priceParticulier,
          }))
        ),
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
    setQuantities(prev => {
      const next = { ...prev }
      delete next[variantId]
      return next
    })
  }


  const handleGenerateDevis = async () => {
    if (!availableItems || availableItems.length === 0) return
    setGeneratingDevis(true)
    setDevisError(null)

    const snapshot = availableItems.map(v => ({
      variantId: v.variantId,
      qty: quantities[v.variantId] ?? v.adjustedQty,
    }))

    const result = await createDevis(snapshot)

    if (result.success) {
      router.push("/mesdevis")
    } else {
      setDevisError(result.error ?? "Erreur lors de la génération du devis")
      setGeneratingDevis(false)
    }
  }

  const displayList = validated ?? items.map(i => ({
    variantId: i.variantId,
    productId: i.productId,
    slug: i.slug,
    title: i.title,
    variantLabel: i.variantLabel,
    imageUrl: i.imageUrl,
    requestedQty: i.qty,
    currentStock: i.stock,
    currentPriceParticulier: i.priceParticulier,
    currentDiscountParticulier: i.discountParticulier,
    currentMoqParticulier: i.moqParticulier,
    currentMoqPro: i.moqPro,
    currentPricingTiers: i.pricingTiers.map(t => ({
      ...t,
      discountPro: (t as any).discountPro ?? null,
    })),
    status: "ok" as const,
    adjustedQty: i.qty,
  }))

  const availableItems = displayList.filter(v => v.status !== "out_of_stock" && v.status !== "unavailable")
  const total = availableItems.reduce((sum, v) => {
    const qty = quantities[v.variantId] ?? v.adjustedQty
    return sum + getUnitPrice(v, qty, isPro) * qty
  }, 0)

  const hasIssues = displayList.some(v => v.status !== "ok")
  const allUnavailable = validated !== null && validated.length > 0 && availableItems.length === 0

  const waMessage = `Bonjour, je souhaite commander :\n${availableItems.map(v => {
    const qty = quantities[v.variantId] ?? v.adjustedQty
    return `- ${v.title}${v.variantLabel !== "Standard" ? ` (${v.variantLabel})` : ""} × ${qty}`
  }).join("\n")}\nSous-total HT : ${Math.round(total)} MAD\nTVA (20%) : ${Math.round(total * 0.2)} MAD\nTotal TTC : ${Math.round(total * 1.2)} MAD`

  const waNumber = whatsapp.replace(/\D/g, "")
  const waLink = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}` : "#"

  if (!hydrated || initialLoading) {
    return (
      <div className="min-h-screen bg-[#f9f9fb]">
        <div className="hidden lg:block w-[90%] mx-auto pt-28 pb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="h-7 bg-gray-100 rounded-lg w-32 animate-pulse" />
              <div className="h-4 bg-gray-100 rounded-lg w-20 mt-2 animate-pulse" />
            </div>
          </div>
          <div className="flex gap-8 items-start">
            <div className="flex-1 space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex gap-4 p-4 bg-white border border-gray-100 rounded-2xl animate-pulse">
                  <div className="w-20 h-20 rounded-xl bg-gray-100 flex-shrink-0" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-3.5 bg-gray-100 rounded-lg w-2/3" />
                    <div className="h-3 bg-gray-100 rounded-lg w-1/3" />
                    <div className="h-3 bg-gray-100 rounded-lg w-1/2" />
                  </div>
                </div>
              ))}
            </div>
            <div className="w-80 flex-shrink-0 space-y-3">
              <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4 animate-pulse">
                <div className="h-1.5 bg-gray-100 rounded-full w-full" />
                <div className="h-4 bg-gray-100 rounded-lg w-1/3" />
                <div className="space-y-2">
                  <div className="h-3 bg-gray-100 rounded-lg w-full" />
                  <div className="h-3 bg-gray-100 rounded-lg w-4/5" />
                </div>
                <div className="h-px bg-gray-100" />
                <div className="flex justify-between">
                  <div className="h-4 bg-gray-100 rounded-lg w-1/4" />
                  <div className="h-4 bg-gray-100 rounded-lg w-1/4" />
                </div>
                <div className="h-11 bg-gray-100 rounded-full w-full" />
                <div className="h-11 bg-gray-100 rounded-full w-full" />
              </div>
            </div>
          </div>
        </div>
        <div className="lg:hidden px-4 pt-20 space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex gap-3 p-3.5 bg-white rounded-2xl border border-gray-100 animate-pulse">
              <div className="w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 bg-gray-100 rounded-lg w-3/4" />
                <div className="h-3 bg-gray-100 rounded-lg w-1/2" />
                <div className="h-3 bg-gray-100 rounded-lg w-1/3" />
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
        <div className="w-20 h-20 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 01-8 0" />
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

  const summaryPanel = (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 space-y-4">
      <p className="text-base font-bold text-black">Récapitulatif</p>

      <div className="space-y-2">
        {availableItems.map(v => {
          const qty = quantities[v.variantId] ?? v.adjustedQty
          const unitPrice = getUnitPrice(v, qty, isPro)
          return (
            <div key={v.variantId} className="flex items-center justify-between text-xs text-gray-500">
              <span className="truncate max-w-[180px]">{v.title}{v.variantLabel !== "Standard" ? ` · ${v.variantLabel}` : ""} × {qty}</span>
              <span className="font-semibold text-gray-700 flex-shrink-0 ml-2">{Math.round(unitPrice * qty)} MAD</span>
            </div>
          )
        })}
      </div>

      <div className="h-px bg-gray-100" />
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">Sous-total HT</span>
        <span className="text-sm font-semibold text-gray-700">{Math.round(total)} MAD</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">TVA (20%)</span>
        <span className="text-sm font-semibold text-gray-700">{Math.round(total * 0.2)} MAD</span>
      </div>
      <div className="flex items-center justify-between pt-1 border-t border-gray-100">
        <span className="text-sm font-bold text-black">Total TTC</span>
        <span className="text-xl font-bold text-black">{Math.round(total * 1.2)} MAD</span>
      </div>
      <p className="text-xs text-gray-400">Livraison calculée à la commande. Paiement à la livraison ou via CMI.</p>
      {allUnavailable ? (
        <div className="w-full py-3 rounded-full bg-gray-100 text-gray-400 text-sm font-bold text-center">
          Aucun article disponible
        </div>
      ) : (
        <div className="space-y-2.5">
          <Link
            href="/checkout"
            className="flex w-full items-center justify-center gap-2 py-3 rounded-full text-white text-sm font-bold hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#295DA9" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 12l2 2 4-4" />
              <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9c1.66 0 3.21.45 4.55 1.23" />
            </svg>
            Passer la commande
          </Link>
          <a href={waLink} target="_blank" rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 py-3 rounded-full text-white text-sm font-bold hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#25D366" }}>
            <WhatsAppIcon />
            Commander sur WhatsApp
          </a>
        </div>
      )}

      {isPro && (
        <div className="space-y-2">
          <button
            onClick={handleGenerateDevis}
            disabled={allUnavailable || generatingDevis}
            className="w-full py-3 rounded-full border-2 border-[#295DA9] text-[#295DA9] text-sm font-bold hover:bg-[#295DA9]/5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {generatingDevis ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin">
                  <path d="M21 12a9 9 0 11-6.219-8.56" />
                </svg>
                Génération...
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <polyline points="14,2 14,8 20,8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                Générer un devis PDF
              </>
            )}
          </button>
          {devisError && (
            <p className="text-xs text-red-500 text-center">{devisError}</p>
          )}
        </div>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f9f9fb]">

      <div className="hidden lg:block w-[90%] mx-auto pt-28 pb-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">Mon panier</h1>
            <p className="text-sm text-gray-400 mt-1">{items.length} article{items.length > 1 ? "s" : ""}</p>
          </div>
          <button onClick={() => { clearCart(); setValidated([]) }} className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors cursor-pointer">
            Vider le panier
          </button>
        </div>

        <AnimatePresence>
          {hasIssues && validated && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl mb-6">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0 mt-0.5">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <div>
                <p className="text-sm font-bold text-amber-700">Certains produits ont changé</p>
                <p className="text-xs text-amber-600 mt-0.5">Nous avons mis à jour votre panier avec les informations actuelles.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-8 items-start">
          <div className="flex-1 min-w-0 space-y-3">
            {!isPro && <FreeShippingBar total={total} threshold={shippingThreshold} />}
            {displayList.map((v) => {
              const qty = quantities[v.variantId] ?? v.adjustedQty
              const moq = isPro ? v.currentMoqPro : v.currentMoqParticulier
              const unitPrice = getUnitPrice(v, qty, isPro)
              const lineTotal = unitPrice * qty
              const isUnavailable = v.status === "out_of_stock" || v.status === "unavailable"

              return (
                <motion.div key={v.variantId} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: isUnavailable ? 0.5 : 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="flex gap-4 p-4 bg-white border border-gray-100 rounded-2xl">
                  <Link href={`/boutique/${v.slug}`} className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                      {v.imageUrl ? (
                        <img src={`${IMG_BASE}${v.imageUrl}`} alt={v.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.2">
                            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21,15 16,10 5,21" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/boutique/${v.slug}`}>
                          <p className="text-sm font-bold text-black truncate hover:text-[#295DA9] transition-colors">{v.title}</p>
                        </Link>
                        {v.variantLabel !== "Standard" && <p className="text-xs text-gray-400 mt-0.5">{v.variantLabel}</p>}
                        <div className="mt-1.5"><StatusBadge status={v.status} /></div>
                        <PricingInfo item={v} qty={qty} isPro={isPro} />
                        {v.status === "price_changed" && v.oldPrice !== undefined && (
                          <p className="text-xs text-blue-500 mt-1">Ancien prix : {Math.round(v.oldPrice)} MAD → {Math.round(v.currentPriceParticulier)} MAD</p>
                        )}
                      </div>
                      <button onClick={() => handleRemoveItem(v.variantId)} className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors cursor-pointer">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <polyline points="3,6 5,6 21,6" /><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6" />
                          <path d="M10,11v6" /><path d="M14,11v6" /><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6" />
                        </svg>
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                      {!isUnavailable ? (
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleQtyChange(v.variantId, qty - 1, v.currentStock, moq)} disabled={qty <= moq} className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer" style={{ backgroundColor: "#295DA9" }}>−</button>
                          <span className="w-8 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: "rgba(41,93,169,0.1)", color: "#295DA9" }}>{qty}</span>
                          <button onClick={() => handleQtyChange(v.variantId, qty + 1, v.currentStock, moq)} disabled={qty >= v.currentStock} className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer" style={{ backgroundColor: "#295DA9" }}>+</button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">Indisponible</span>
                      )}
                      <div className="text-right">
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total HT</p>
                        <p className="text-lg font-bold text-black leading-tight">{Math.round(lineTotal)} MAD</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          <div className="w-80 flex-shrink-0 sticky top-24 space-y-3">
            {summaryPanel}
          </div>
        </div>
      </div>

      <div className="lg:hidden min-h-screen">

        <div className="bg-white border-b border-gray-100 px-4 pt-16 pb-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <Link href="/boutique" className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2.2" strokeLinecap="round">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
            </Link>
            <div>
              <h1 className="text-base font-bold text-black leading-tight">Mon panier</h1>
              <p className="text-xs text-gray-400">{items.length} article{items.length > 1 ? "s" : ""}</p>
            </div>
          </div>
          <button onClick={() => { clearCart(); setValidated([]) }} className="text-[11px] text-red-400 font-semibold cursor-pointer">
            Vider
          </button>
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

        <div className="px-4 mt-3 space-y-3 pb-96">
          {!isPro && <FreeShippingBar total={total} threshold={shippingThreshold} />}
          {displayList.map((v) => {
            const qty = quantities[v.variantId] ?? v.adjustedQty
            const moq = isPro ? v.currentMoqPro : v.currentMoqParticulier
            const unitPrice = getUnitPrice(v, qty, isPro)
            const lineTotal = unitPrice * qty
            const isUnavailable = v.status === "out_of_stock" || v.status === "unavailable"

            return (
              <motion.div key={v.variantId} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: isUnavailable ? 0.45 : 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="bg-white rounded-2xl border border-gray-100 p-3.5">
                <div className="flex gap-3">
                  <Link href={`/boutique/${v.slug}`} className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                      {v.imageUrl ? (
                        <img src={`${IMG_BASE}${v.imageUrl}`} alt={v.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.2">
                            <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21,15 16,10 5,21" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-black leading-snug line-clamp-2">{v.title}</p>
                        {v.variantLabel !== "Standard" && <p className="text-[11px] text-gray-400 mt-0.5">{v.variantLabel}</p>}
                        {v.status !== "ok" && <div className="mt-1"><StatusBadge status={v.status} /></div>}
                        <PricingInfo item={v} qty={qty} isPro={isPro} />
                      </div>
                      <button onClick={() => handleRemoveItem(v.variantId)} className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-400 cursor-pointer">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                          <polyline points="3,6 5,6 21,6" /><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6" />
                          <path d="M10,11v6" /><path d="M14,11v6" />
                          <path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
                  {!isUnavailable ? (
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => handleQtyChange(v.variantId, qty - 1, v.currentStock, moq)} disabled={qty <= moq} className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold text-white disabled:opacity-30 cursor-pointer" style={{ backgroundColor: "#295DA9" }}>−</button>
                      <span className="w-8 h-7 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: "rgba(41,93,169,0.1)", color: "#295DA9" }}>{qty}</span>
                      <button onClick={() => handleQtyChange(v.variantId, qty + 1, v.currentStock, moq)} disabled={qty >= v.currentStock} className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold text-white disabled:opacity-30 cursor-pointer" style={{ backgroundColor: "#295DA9" }}>+</button>
                      <span className="text-[10px] text-gray-400 ml-0.5">{v.currentStock} en stock</span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">Indisponible</span>
                  )}

                  <div className="text-right">
                    <p className="text-sm font-bold text-black">{Math.round(lineTotal)} MAD</p>
                    <p className="text-[10px] text-gray-400">{Math.round(unitPrice)} MAD/u</p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 px-4 pt-4 pb-20 shadow-[0_-8px_32px_rgba(0,0,0,0.06)]">
          {availableItems.length > 0 && (
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {availableItems.slice(0, 3).map(v => (
                    <div key={v.variantId} className="w-7 h-7 rounded-full overflow-hidden bg-gray-100 border-2 border-white flex-shrink-0">
                      {v.imageUrl ? (
                        <img src={`${IMG_BASE}${v.imageUrl}`} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gray-100" />
                      )}
                    </div>
                  ))}
                  {availableItems.length > 3 && (
                    <div className="w-7 h-7 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center text-[9px] font-bold text-gray-500 flex-shrink-0">
                      +{availableItems.length - 3}
                    </div>
                  )}
                </div>
                <span className="text-xs text-gray-500">{availableItems.length} article{availableItems.length > 1 ? "s" : ""}</span>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total</p>
                <p className="text-lg font-bold text-black leading-tight">{Math.round(total)} MAD</p>
              </div>
            </div>
          )}

          {allUnavailable ? (
            <div className="w-full py-3.5 rounded-full bg-gray-100 text-gray-400 text-sm font-bold text-center">
              Aucun article disponible
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2.5">
                <Link
                  href="/checkout"
                  className="flex-1 h-12 flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: "#295DA9" }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 12l2 2 4-4" />
                    <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9c1.66 0 3.21.45 4.55 1.23" />
                  </svg>
                  Commander
                </Link>

                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 flex items-center justify-center rounded-full flex-shrink-0"
                  style={{ backgroundColor: "#25D366" }}
                >
                  <WhatsAppIcon size={20} />
                </a>

                {isPro && (
                  <button
                    onClick={handleGenerateDevis}
                    disabled={allUnavailable || generatingDevis}
                    className="w-12 h-12 flex items-center justify-center rounded-full border-2 border-[#295DA9] flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Générer un devis PDF"
                  >
                    {generatingDevis ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round" className="animate-spin">
                        <path d="M21 12a9 9 0 11-6.219-8.56" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="1.8" strokeLinecap="round">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                        <polyline points="14,2 14,8 20,8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                      </svg>
                    )}
                  </button>
                )}
              </div>
              {devisError && (
                <p className="text-[11px] text-red-500 text-center">{devisError}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}