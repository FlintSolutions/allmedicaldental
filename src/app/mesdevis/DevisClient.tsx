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
  if (expired) return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>Expiré</span>
  if (days <= 7) return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-600">Expire dans {days}j</span>
  return <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>Valide {days}j</span>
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

  useEffect(() => { loadResolved() }, [loadResolved])

  const total = resolved ? resolved.reduce((sum, i) => sum + i.lineTotal, 0) : null

  const handleAddToCart = async () => {
    if (!resolved) return
    setAddingId(true)
    for (const item of resolved.filter(i => i.stock > 0)) {
      addItem({
        variantId: item.variantId, productId: item.productId, slug: item.slug, title: item.title,
        variantLabel: item.variantLabel, imageUrl: item.imageUrl, qty: Math.min(item.qty, item.stock),
        priceParticulier: item.priceParticulier, discountParticulier: item.discountParticulier,
        stock: item.stock, moqParticulier: item.moqParticulier, moqPro: item.moqPro, pricingTiers: item.pricingTiers,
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
      transition={{ duration: 0.2 }}
      className="overflow-hidden border-b border-black"
    >
      <div className="py-6">
        <div className="flex gap-5 items-center">

          <div className="w-28 h-28 rounded-xl overflow-hidden flex-shrink-0 relative bg-gray-50 border border-gray-100 flex items-center justify-center">

              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="1.2" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <polyline points="14,2 14,8 20,8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
          </div>

          <div className="flex-1 min-w-0 flex flex-col gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold tracking-widest uppercase text-gray-400 font-mono">{devis.code}</span>
              <ExpiryBadge expiresAt={devis.expiresAt} />
            </div>
            <p className="text-base font-headline font-bold text-black capitalize">{day} {date}</p>
            <p className="text-xs text-gray-400">
              {items.length} article{items.length > 1 ? "s" : ""}
              {total !== null && <> · <span className="font-semibold text-gray-600">{Math.round(total * 1.2)} MAD TTC</span></>}
              {total === null && resolving && <> · <span className="text-gray-300">calcul...</span></>}
            </p>

            <div className="flex items-center gap-8 mt-0.5">
              <button
                onClick={() => setExpanded(e => !e)}
                className="flex items-center gap-1.5 cursor-pointer group"
              >
                <motion.svg
                  animate={{ rotate: expanded ? 180 : 0 }}
                  transition={{ duration: 0.18 }}
                  width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round"
                  className="group-hover:stroke-gray-600 transition-colors"
                >
                  <polyline points="6,9 12,15 18,9" />
                </motion.svg>
                <span className="text-xs font-semibold text-[#295DA9] group-hover:text-gray-600 transition-colors">
                  {expanded ? "Masquer" : "Voir les articles"}
                </span>
              </button>
              <button
                onClick={handleDelete}
                disabled={deletingId || addingId}
                className="flex items-center gap-1.5 cursor-pointer group disabled:opacity-40"
              >
                {deletingId ? (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>
                ) : (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2" strokeLinecap="round" className="group-hover:stroke-red-400 transition-colors">
                    <polyline points="3,6 5,6 21,6" /><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6" />
                    <path d="M10,11v6" /><path d="M14,11v6" /><path d="M9,6V4a1,1,0,0,1,1-1h4a1,1,0,0,1,1,1V6" />
                  </svg>
                )}
                <span className="text-xs font-semibold text-[#295DA9] group-hover:text-red-400 transition-colors">Supprimer</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col items-end gap-3 flex-shrink-0">
            {total !== null && (
              <div className="text-right">
                <div className="flex items-end gap-1">
                  <span className="text-2xl font-bold text-black leading-none">{Math.round(total * 1.2)}</span>
                  <span className="text-sm font-light text-gray-400 mb-0.5">MAD</span>
                </div>
                <p className="text-xs text-gray-400">TTC</p>
              </div>
            )}
            <div className="flex flex-col gap-2">
              {expired ? (
                <Link href="/panier"
                  className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-white text-sm font-bold hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: "#295DA9" }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Nouveau devis
                </Link>
              ) : (
                <>
                  <button
                    onClick={handleAddToCart}
                    disabled={addingId || deletingId || resolving || resolved === null}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: justAdded ? "#16a34a" : "#295DA9", color: "white" }}
                  >
                    {justAdded ? (
                      <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>Ajouté</>
                    ) : (
                      <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>{addingId ? "..." : "Ajouter au panier"}</>
                    )}
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={deletingId || downloadingId}
                    className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold border border-black text-black hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {downloadingId ? (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>
                    ) : (
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7,10 12,15 17,10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                    )}
                    Télécharger PDF
                  </button>
                </>
              )}
            </div>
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
            className="overflow-hidden"
          >
            <div className="pb-6 space-y-3">
              {resolving && (
                <div className="flex gap-4">
                  {[1, 2].map(i => (
                    <div key={i} className="flex items-center gap-2 animate-pulse">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex-shrink-0" />
                      <div className="space-y-1">
                        <div className="h-2.5 bg-gray-100 rounded-full w-24" />
                        <div className="h-2 bg-gray-100 rounded-full w-16" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {resolved && (
                <>
                  {resolved.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4 py-3 border-b border-gray-100">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0"
                        style={{ backgroundImage: "url('/productbg.png')", backgroundSize: "cover" }}>
                        {item.imageUrl && (
                          <img src={`${IMG_BASE}${item.imageUrl}`} alt={item.title} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-headline font-bold text-black truncate">{item.title}</p>
                        {item.variantLabel !== "Standard" && <p className="text-xs text-gray-400">{item.variantLabel}</p>}
                        {item.stock === 0 && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>Rupture</span>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="flex items-end gap-0.5 justify-end">
                          <span className="text-base font-bold text-black leading-none">{Math.round(item.lineTotal)}</span>
                          <span className="text-xs font-light text-gray-400 mb-0.5">MAD</span>
                        </div>
                        <p className="text-xs text-gray-400">× {item.qty}</p>
                      </div>
                    </div>
                  ))}
                  {total !== null && (
                    <div className="pt-3 space-y-2">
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
                    </div>
                  )}
                </>
              )}
            </div>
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
    if (result.success && result.devisList) setDevisList(result.devisList)
    else setError(result.error ?? "Erreur de chargement")
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!authLoading && isPro) load()
    else if (!authLoading && !isPro) setLoading(false)
  }, [authLoading, isPro, load])

  const handleDelete = (id: number) => setDevisList(prev => prev.filter(d => d.id !== id))

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-white pt-28 pb-16">
        <div className="w-[90%] mx-auto">
          <div className="h-14 bg-gray-100 rounded-lg w-56 animate-pulse mb-2" />
          <div className="h-4 bg-gray-100 rounded-lg w-24 animate-pulse mb-8" />
          <div className="space-y-0">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-5 py-6 border-b border-black animate-pulse">
                <div className="w-28 h-28 rounded-xl bg-gray-100 flex-shrink-0" />
                <div className="flex-1 space-y-2.5 py-1">
                  <div className="h-3 bg-gray-100 rounded-lg w-1/4" />
                  <div className="h-4 bg-gray-100 rounded-lg w-2/3" />
                  <div className="h-3 bg-gray-100 rounded-lg w-1/3" />
                </div>
                <div className="flex flex-col gap-2 items-end">
                  <div className="h-8 bg-gray-100 rounded-lg w-20" />
                  <div className="h-10 bg-gray-100 rounded-full w-36" />
                  <div className="h-10 bg-gray-100 rounded-full w-36" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!isPro) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-5 px-4">
        <div className="w-20 h-20 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round">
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
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-sm text-red-500 font-medium">{error}</p>
        <button onClick={load} className="px-6 py-2.5 rounded-full text-sm font-bold text-white" style={{ backgroundColor: "#295DA9" }}>Réessayer</button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white pt-28 pb-24">
      <div className="w-[90%] mx-auto">

        <div className="pb-6 border-b border-black mb-0">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-headline font-bold text-black tracking-tight">Mes devis</h1>
            {devisList.length > 0 && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full self-center" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>
                {devisList.length} devis
              </span>
            )}
          </div>
        </div>

        {devisList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center">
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
          <div>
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