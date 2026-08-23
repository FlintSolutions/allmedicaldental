/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import { useCart } from "@/context/CartContext"
import { getMyDevis, deleteDevis, resolveDevisItems, type Devis, type DevisSnapshot } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""
const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

type ResolvedItem = Awaited<ReturnType<typeof resolveDevisItems>>[number]

function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt) < new Date()
}

function daysLeft(expiresAt: string): number {
  const diff = new Date(expiresAt).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

function formatDate(dateStr: string): { day: string; date: string } {
  const d = new Date(dateStr)
  const day = d.toLocaleDateString("fr-FR", { weekday: "long" })
  const date = d.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })
  return { day: day.charAt(0).toUpperCase() + day.slice(1), date }
}

function ExpiryBadge({ expiresAt }: { expiresAt: string }) {
  const expired = isExpired(expiresAt)
  const days = daysLeft(expiresAt)
  if (expired) return <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 text-red-500 border border-red-100">Expiré</span>
  if (days <= 7) return <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100">Expire dans {days}j</span>
  return <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">Valide {days}j</span>
}

function SkeletonRow() {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-3 bg-gray-100 rounded-full w-24" />
          <div className="h-5 bg-gray-100 rounded-full w-40" />
          <div className="h-3 bg-gray-100 rounded-full w-20" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-8 w-24 bg-gray-100 rounded-full" />
          <div className="h-8 w-24 bg-gray-100 rounded-full" />
          <div className="h-8 w-8 bg-gray-100 rounded-full" />
        </div>
      </div>
    </div>
  )
}

function DevisRow({ devis, onDelete }: { devis: Devis; onDelete: (id: number) => void }) {
  const { addItem } = useCart()
  const [resolved, setResolved] = useState<ResolvedItem[] | null>(null)
  const [resolving, setResolving] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [deletingId, setDeletingId] = useState(false)
  const [addingId, setAddingId] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const [downloadingId, setDownloadingId] = useState(false)

  const expired = isExpired(devis.expiresAt)
  const { day, date } = formatDate(devis.createdAt)
  const items = devis.items as DevisSnapshot[]

  const loadResolved = useCallback(async () => {
    if (resolved !== null) return
    setResolving(true)
    const data = await resolveDevisItems(items)
    setResolved(data)
    setResolving(false)
  }, [items, resolved])

  useEffect(() => {
    loadResolved()
  }, [loadResolved])

  const total = resolved ? resolved.reduce((sum, i) => sum + i.lineTotal, 0) : null

  const handleAddToCart = async () => {
    if (!resolved) return
    setAddingId(true)
    for (const item of resolved.filter(i => i.stock > 0)) {
      addItem({
        variantId: item.variantId,
        productId: item.productId,
        slug: item.slug,
        title: item.title,
        variantLabel: item.variantLabel,
        imageUrl: item.imageUrl,
        qty: Math.min(item.qty, item.stock),
        priceParticulier: item.priceParticulier,
        discountParticulier: item.discountParticulier,
        stock: item.stock,
        moqParticulier: item.moqParticulier,
        moqPro: item.moqPro,
        pricingTiers: item.pricingTiers,
      })
    }
    setAddingId(false)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 2000)
  }

  const handleDownload = async () => {
    setDownloadingId(true)
    try {
      const res = await fetch(`${API_BASE}/api/devis/${devis.id}/pdf`, { credentials: "include" })
      if (!res.ok) { setDownloadingId(false); return }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `devis-${devis.code}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch { }
    setDownloadingId(false)
  }

  const handleDelete = async () => {
    setDeletingId(true)
    await deleteDevis(devis.id)
    onDelete(devis.id)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -16, height: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="bg-white border border-gray-100 rounded-2xl overflow-hidden"
    >
      <div className="p-4 sm:p-5">
        <div className="hidden sm:flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border border-gray-100 bg-gray-50">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={expired ? "#d1d5db" : "#295DA9"} strokeWidth="1.8" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14,2 14,8 20,8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-bold tracking-widest uppercase text-[#295DA9]/50 font-mono">{devis.code}</span>
                <ExpiryBadge expiresAt={devis.expiresAt} />
              </div>
              <p className="text-sm font-bold text-black mt-0.5 capitalize truncate">{day} {date}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {items.length} article{items.length > 1 ? "s" : ""}
                {total !== null && <> · <span className="font-semibold text-gray-600">{Math.round(total * 1.2)} MAD TTC</span></>}
                {total === null && resolving && <> · <span className="text-gray-300">calcul...</span></>}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {expired ? (
              <Link
                href="/panier"
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white hover:opacity-90 transition-opacity"
                style={{ backgroundColor: "#295DA9" }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Nouveau devis
              </Link>
            ) : (
              <>
                <button
                  onClick={handleAddToCart}
                  disabled={addingId || deletingId || resolving || resolved === null}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: justAdded ? "#16a34a" : "rgba(41,93,169,0.08)", color: justAdded ? "#fff" : "#295DA9" }}
                >
                  {justAdded ? (
                    <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>Ajouté</>
                  ) : (
                    <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" /></svg>{addingId ? "..." : "Ajouter au panier"}</>
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  disabled={deletingId || downloadingId}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {downloadingId ? (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7,10 12,15 17,10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                  )}
                  Télécharger PDF
                </button>
              </>
            )}
            <button
              onClick={() => setExpanded(e => !e)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
                <polyline points="6,9 12,15 18,9" />
              </svg>
            </button>
            <button
              onClick={handleDelete}
              disabled={deletingId || addingId}
              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {deletingId ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polyline points="3,6 5,6 21,6" /><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6" />
                  <path d="M10,11v6" /><path d="M14,11v6" /><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="sm:hidden">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border border-gray-100 bg-gray-50">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={expired ? "#d1d5db" : "#295DA9"} strokeWidth="1.8" strokeLinecap="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <polyline points="14,2 14,8 20,8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-[#295DA9]/50 font-mono">{devis.code}</span>
                  <ExpiryBadge expiresAt={devis.expiresAt} />
                </div>
                <p className="text-sm font-bold text-black mt-0.5 capitalize truncate">{day} {date}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {items.length} article{items.length > 1 ? "s" : ""}
                  {total !== null && <> · <span className="font-semibold text-gray-600">{Math.round(total)} MAD</span></>}
                  {total === null && resolving && <> · <span className="text-gray-300">calcul...</span></>}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => setExpanded(e => !e)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}>
                  <polyline points="6,9 12,15 18,9" />
                </svg>
              </button>
              <button
                onClick={handleDelete}
                disabled={deletingId || addingId}
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {deletingId ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <polyline points="3,6 5,6 21,6" /><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6" />
                    <path d="M10,11v6" /><path d="M14,11v6" /><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6" />
                  </svg>
                )}
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            {expired ? (
              <Link
                href="/panier"
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold text-white hover:opacity-90 transition-opacity"
                style={{ backgroundColor: "#295DA9" }}
              >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Nouveau devis
              </Link>
            ) : (
              <>
                <button
                  onClick={handleAddToCart}
                  disabled={addingId || deletingId || resolving || resolved === null}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: justAdded ? "#16a34a" : "rgba(41,93,169,0.08)", color: justAdded ? "#fff" : "#295DA9" }}
                >
                  {justAdded ? (
                    <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>Ajouté</>
                  ) : (
                    <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" /></svg>{addingId ? "..." : "Ajouter au panier"}</>
                  )}
                </button>
                <button
                  onClick={handleDownload}
                  disabled={deletingId || downloadingId}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {downloadingId ? (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7,10 12,15 17,10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                  )}
                  Télécharger PDF
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-gray-50"
          >
            {resolving && (
              <div className="px-5 py-4 flex gap-4">
                {[1, 2].map(i => (
                  <div key={i} className="flex items-center gap-2 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex-shrink-0" />
                    <div className="space-y-1">
                      <div className="h-2.5 bg-gray-100 rounded-full w-24" />
                      <div className="h-2 bg-gray-100 rounded-full w-16" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {resolved && (
              <div className="px-4 sm:px-5 py-4 space-y-3">
                {resolved.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                      {item.imageUrl ? (
                        <img src={`${IMG_BASE}${item.imageUrl}`} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21,15 16,10 5,21" /></svg>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-800 truncate">{item.title}</p>
                      {item.variantLabel !== "Standard" && <p className="text-[10px] text-gray-400">{item.variantLabel}</p>}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-bold text-black">{Math.round(item.lineTotal)} MAD</p>
                    </div>
                    {item.stock === 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-400 border border-red-100 flex-shrink-0">Rupture</span>
                    )}
                  </div>
                ))}
                {total !== null && (
                  <div className="pt-3 border-t border-gray-100 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">Sous-total HT</span>
                      <span className="text-xs font-semibold text-gray-600">{Math.round(total)} MAD</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-400">TVA (20%)</span>
                      <span className="text-xs font-semibold text-gray-600">{Math.round(total * 0.2)} MAD</span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total TTC</span>
                      <span className="text-sm font-bold text-black">{Math.round(total * 1.2)} MAD</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function DevisClient() {
  const { isPro, isLoading: authLoading } = useAuth()
  const [devisList, setDevisList] = useState<Devis[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const result = await getMyDevis()
    if (result.success && result.devisList) {
      setDevisList(result.devisList)
    } else {
      setError(result.error ?? "Erreur de chargement")
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!authLoading && isPro) load()
    else if (!authLoading && !isPro) setLoading(false)
  }, [authLoading, isPro, load])

  const handleDelete = (id: number) => {
    setDevisList(prev => prev.filter(d => d.id !== id))
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#f9f9fb] pt-28 pb-16">
        <div className="w-[90%]  mx-auto">
          <div className="mb-8">
            <div className="h-8 bg-gray-100 rounded-full w-48 animate-pulse" />
            <div className="h-4 bg-gray-100 rounded-full w-32 mt-2 animate-pulse" />
          </div>
          <div className="space-y-3">{[1, 2, 3].map(i => <SkeletonRow key={i} />)}</div>
        </div>
      </div>
    )
  }

  if (!isPro) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-5 px-4">
        <div className="w-20 h-20 rounded-full bg-[#295DA9]/5 border border-[#295DA9]/10 flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="1.5" strokeLinecap="round">
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14,2 14,8 20,8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-black">Accès réservé aux professionnels</p>
          <p className="text-sm text-gray-400 mt-1">Créez un compte professionnel pour accéder aux devis</p>
        </div>
        <Link href="/" className="px-8 py-3 rounded-full text-sm font-bold text-white hover:opacity-90 transition-opacity" style={{ backgroundColor: "#295DA9" }}>
          Retour à l&apos;accueil
        </Link>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f9f9fb] flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-sm text-red-500 font-medium">{error}</p>
        <button onClick={load} className="px-6 py-2.5 rounded-full text-sm font-bold text-white" style={{ backgroundColor: "#295DA9" }}>Réessayer</button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f9f9fb] pt-28 pb-24">
      <div className="w-[90%]  mx-auto">
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">Mes devis</h1>
            <p className="text-sm text-gray-400 mt-1">{devisList.length === 0 ? "Aucun devis" : `${devisList.length} devis`}</p>
          </div>

        </div>

        {devisList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-5">
            <div className="w-20 h-20 rounded-full bg-white  flex items-center justify-center ">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.4" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14,2 14,8 20,8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-lg font-bold text-black">Aucun devis pour l&apos;instant</p>
              <p className="text-sm text-gray-400 mt-1">Ajoutez des produits à votre panier pour générer un devis</p>
            </div>
            <Link href="/panier" className="px-8 py-3 rounded-full text-sm font-bold text-white hover:opacity-90 transition-opacity" style={{ backgroundColor: "#295DA9" }}>
              Aller au panier
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {devisList.map(devis => (
                <DevisRow key={devis.id} devis={devis} onDelete={handleDelete} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}