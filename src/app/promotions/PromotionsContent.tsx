/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/purity */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Tag } from "lucide-react"
import ProductCard from "@/components/card/ProductCard"
import { useAuth } from "@/context/AuthContext"
import type { PromotionsResponse, PromoProduct, LivePromotion } from "./actions"

const SORT_OPTIONS = [
    { value: "newest", label: "Par défaut" },
    { value: "price_asc", label: "Prix croissant" },
    { value: "price_desc", label: "Prix décroissant" },
    { value: "name_asc", label: "A → Z" },
]

function ChevronIcon({ open }: { open: boolean }) {
    return (
        <motion.svg animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.18 }}
            width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="6,9 12,15 18,9" />
        </motion.svg>
    )
}

function Countdown({ expiresAt }: { expiresAt: string }) {
    const [timeLeft, setTimeLeft] = useState("")

    useEffect(() => {
        const calc = () => {
            const diff = new Date(expiresAt).getTime() - Date.now()
            if (diff <= 0) { setTimeLeft("Expirée"); return }
            const d = Math.floor(diff / 86400000)
            const h = Math.floor((diff % 86400000) / 3600000)
            const m = Math.floor((diff % 3600000) / 60000)
            const s = Math.floor((diff % 60000) / 1000)
            if (d > 0) setTimeLeft(`${d}j ${h}h ${m}m`)
            else setTimeLeft(`${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`)
        }
        calc()
        const t = setInterval(calc, 1000)
        return () => clearInterval(t)
    }, [expiresAt])

    const isExpired = timeLeft === "Expirée"
    const isUrgent = !isExpired && new Date(expiresAt).getTime() - Date.now() < 3600000

    return (
        <span className={`text-sm font-bold font-mono ${isExpired ? "text-gray-400" : isUrgent ? "text-red-500" : "text-amber-600"}`}>
            ⏱ {timeLeft}
        </span>
    )
}

function ProductCardWithCountdown({ product, accountType }: {
    product: PromoProduct
    accountType: "PARTICULIER" | "PROFESSIONNEL" | null
}) {
    return (
        <div className="relative">
            <ProductCard product={product as any} accountType={accountType} />
        </div>
    )
}



function SortDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const current = SORT_OPTIONS.find(o => o.value === value)
    useEffect(() => {
        const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
        document.addEventListener("mousedown", h)
        return () => document.removeEventListener("mousedown", h)
    }, [])
    return (
        <div ref={ref} className="relative">
            <button onClick={() => setOpen(o => !o)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 cursor-pointer bg-[#F8F8F8] text-sm font-medium text-black hover:border-gray-300 transition-colors">
                {current?.label}
                <ChevronIcon open={open} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-1.5 w-48 bg-white border border-gray-100 rounded-2xl shadow-lg z-30 overflow-hidden py-1">
                        {SORT_OPTIONS.map(opt => (
                            <button key={opt.value} onClick={() => { onChange(opt.value); setOpen(false) }}
                                className={`w-full text-left px-4 py-2.5 text-sm transition-colors cursor-pointer flex items-center justify-between ${value === opt.value ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-700 hover:bg-gray-50"}`}>
                                {opt.label}
                                {value === opt.value && (
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2.5" strokeLinecap="round">
                                        <polyline points="20,6 9,17 4,12" />
                                    </svg>
                                )}
                            </button>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

type Props = { initialData: PromotionsResponse }

export default function PromotionsContent({ initialData }: Props) {
    const { accountType } = useAuth()
    const [selectedPromo, setSelectedPromo] = useState<number | null>(null)
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
    const [sort, setSort] = useState("newest")
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
    const [mobileSortOpen, setMobileSortOpen] = useState(false)

    const { promotions, products } = initialData

    const getProductExpiry = (productId: number): string | null => {
        for (const promo of promotions) {
            if (promo.items.some(i => i.productId === productId)) return promo.expiresAt
        }
        return null
    }

    const getProductPromo = (productId: number): LivePromotion | null => {
        return promotions.find(p => p.items.some(i => i.productId === productId)) ?? null
    }

    let filtered = products

    if (selectedPromo !== null) {
        const promo = promotions.find(p => p.id === selectedPromo)
        if (promo) {
            const ids = new Set(promo.items.map(i => i.productId))
            filtered = filtered.filter(p => ids.has(p.id))
        }
    }

    if (selectedCategory !== null) {
        filtered = filtered.filter(p => p.category.id === selectedCategory)
    }

    if (sort === "price_asc") filtered = [...filtered].sort((a, b) => (a.variants[0]?.priceParticulier ?? 0) - (b.variants[0]?.priceParticulier ?? 0))
    else if (sort === "price_desc") filtered = [...filtered].sort((a, b) => (b.variants[0]?.priceParticulier ?? 0) - (a.variants[0]?.priceParticulier ?? 0))
    else if (sort === "name_asc") filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title))

    const categories = Array.from(new Map(products.map(p => [p.category.id, p.category])).values())

    return (
        <div className="min-h-screen bg-white">
            <div className="lg:hidden fixed top-14 left-0 right-0 z-[55] flex items-center justify-between px-4 py-2.5 border-b border-gray-100 bg-white">
                <div className="flex items-center gap-1.5 text-xs text-gray-400 min-w-0">
                    {promotions[0] && <Countdown expiresAt={promotions[0].expiresAt} />}
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => { setMobileFilterOpen(true); setMobileSortOpen(false) }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${(selectedPromo !== null || selectedCategory !== null) ? "border-[#295DA9] text-[#295DA9] bg-[#295DA9]/5" : "border-gray-200 text-gray-500"}`}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="11" y1="18" x2="13" y2="18" />
                        </svg>
                        Filtres
                    </button>
                    <button onClick={() => { setMobileSortOpen(true); setMobileFilterOpen(false) }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${sort !== "newest" ? "border-[#295DA9] text-[#295DA9] bg-[#295DA9]/5" : "border-gray-200 text-gray-500"}`}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <path d="M3 6h18M6 12h12M9 18h6" />
                        </svg>
                        {SORT_OPTIONS.find(o => o.value === sort)?.label}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {mobileFilterOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileFilterOpen(false)} className="fixed inset-0 bg-black/50 z-[58] lg:hidden" />
                        <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 320 }}
                            className="fixed bottom-0 left-0 right-0 z-[59] bg-white rounded-t-3xl max-h-[85vh] flex flex-col lg:hidden">
                            <div className="flex-shrink-0 px-5 pt-0 pb-3 border-b border-gray-100">
                                <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4" />
                                <div className="flex items-center justify-between">
                                    <p className="font-bold text-base text-black">Filtres</p>
                                    <button onClick={() => mobileFilterOpen && setMobileFilterOpen(false)} className="px-4 py-1.5 rounded-full text-sm font-semibold text-white bg-[#295DA9]">Appliquer</button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto px-4 py-3" style={{ paddingBottom: 90 }}>
                                {promotions.length > 1 && (
                                    <div className="mb-4">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Promotions</p>
                                        <button onClick={() => setSelectedPromo(null)}
                                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold mb-1 transition-all ${selectedPromo === null ? "bg-[#295DA9] text-white" : "bg-gray-50 text-gray-700"}`}>
                                            Toutes les promotions
                                        </button>
                                        {promotions.map(p => (
                                            <button key={p.id} onClick={() => { setSelectedPromo(selectedPromo === p.id ? null : p.id); setMobileFilterOpen(false) }}
                                                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all ${selectedPromo === p.id ? "text-[#295DA9] bg-[#295DA9]/5" : "text-gray-700 hover:bg-gray-50"}`}>
                                                {p.title}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Catégories</p>
                                <button onClick={() => setSelectedCategory(null)}
                                    className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold mb-1 transition-all ${selectedCategory === null ? "bg-[#295DA9] text-white" : "bg-gray-50 text-gray-700"}`}>
                                    Toutes les catégories
                                </button>
                                {categories.map(cat => (
                                    <button key={cat.id} onClick={() => { setSelectedCategory(selectedCategory === cat.id ? null : cat.id); setMobileFilterOpen(false) }}
                                        className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-all ${selectedCategory === cat.id ? "text-[#295DA9] bg-[#295DA9]/5" : "text-gray-700 hover:bg-gray-50"}`}>
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {mobileSortOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileSortOpen(false)} className="fixed inset-0 bg-black/50 z-[58] lg:hidden" />
                        <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 320 }}
                            className="fixed bottom-0 left-0 right-0 z-[59] bg-white rounded-t-3xl lg:hidden">
                            <div className="px-5 pt-0" style={{ paddingBottom: 90 }}>
                                <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
                                <p className="font-bold text-base text-black mb-3">Trier par</p>
                                <div className="space-y-1.5">
                                    {SORT_OPTIONS.map(option => (
                                        <button key={option.value} onClick={() => { setSort(option.value); setMobileSortOpen(false) }}
                                            className={`w-full text-left px-4 py-3.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-between ${sort === option.value ? "bg-[#295DA9]/5 text-[#295DA9] font-semibold" : "text-gray-700 hover:bg-gray-50"}`}>
                                            {option.label}
                                            {sort === option.value && (
                                                <div className="w-5 h-5 rounded-full flex items-center justify-center bg-[#295DA9]">
                                                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><polyline points="20,6 9,17 4,12" /></svg>
                                                </div>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <div className="w-[90%] mx-auto pb-24 sm:pb-10" style={{ paddingTop: "calc(56px + 44px + 16px)" }}>
                <div className="hidden lg:flex items-center gap-2 mb-6">
                    <span className="text-[11px] text-gray-400 font-medium uppercase tracking-[0.18em]">Accueil</span>
                    <span className="text-gray-300 text-[11px]">/</span>
                    <span className="text-[11px] text-[#295DA9] font-semibold uppercase tracking-[0.18em] flex items-center gap-1">
                        <Tag size={10} /> Promotions
                    </span>
                </div>

                <div className="flex gap-8">
                    <aside className="hidden lg:block w-52 flex-shrink-0">
                        <div className="sticky top-6 pt-0 space-y-6">
                            {promotions.length > 1 && (
                                <div>
                                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Promotions</p>
                                    <button onClick={() => setSelectedPromo(null)}
                                        className={`w-full text-left text-sm py-1.5 px-2.5 rounded-xl mb-1 transition-colors ${selectedPromo === null ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}>
                                        Toutes
                                    </button>
                                    {promotions.map(p => (
                                        <button key={p.id} onClick={() => setSelectedPromo(selectedPromo === p.id ? null : p.id)}
                                            className={`w-full text-left text-sm py-1.5 px-2.5 rounded-xl transition-colors block ${selectedPromo === p.id ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}>
                                            <span className="truncate block">{p.title}</span>
                                            <Countdown expiresAt={p.expiresAt} />
                                        </button>
                                    ))}
                                </div>
                            )}
                            <div>
                                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Catégories</p>
                                <button onClick={() => setSelectedCategory(null)}
                                    className={`w-full text-left text-sm py-1.5 px-2.5 rounded-xl mb-1 transition-colors ${selectedCategory === null ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}>
                                    Toutes les catégories
                                </button>
                                {categories.map(cat => (
                                    <button key={cat.id} onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                                        className={`w-full text-left text-sm py-1.5 px-2.5 rounded-xl transition-colors ${selectedCategory === cat.id ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}>
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </aside>

                    <div className="flex-1 min-w-0 lg:pt-0">
                        <div className="hidden lg:flex justify-between items-center mb-5">
                            <div className="flex flex-col gap-1">
                                {promotions[0] && (
                                    <h2 className="text-lg font-bold text-gray-900">{promotions[0].title}</h2>
                                )}
                                <div className="flex items-center gap-2">
                                    <Tag size={13} className="text-[#295DA9]" />
                                    <p className="text-sm text-gray-400">{filtered.length} produit{filtered.length !== 1 ? "s" : ""} en promotion</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {promotions[0] && (
                                    <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-200 bg-[#F8F8F8] h-full">
                                        <Countdown expiresAt={promotions[0].expiresAt} />
                                    </div>
                                )}
                                <SortDropdown value={sort} onChange={setSort} />
                            </div>
                        </div>

                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 text-center">
                                <div className="w-16 h-16 rounded-2xl bg-[#295DA9]/5 flex items-center justify-center mb-4">
                                    <Tag size={28} className="text-[#295DA9]/30" />
                                </div>
                                <p className="text-base font-bold text-black">Aucun produit en promotion</p>
                                <p className="text-sm text-gray-400 mt-1">Revenez bientôt pour nos prochaines offres</p>
                                {(selectedPromo !== null || selectedCategory !== null) && (
                                    <button onClick={() => { setSelectedPromo(null); setSelectedCategory(null) }}
                                        className="mt-5 px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-[#295DA9]">
                                        Voir tout
                                    </button>
                                )}
                            </div>
                        ) : (
                            <motion.div
                                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"
                                initial="hidden" animate="visible"
                                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.035 } } }}
                            >
                                {filtered.map(product => {
                                    const promo = getProductPromo(product.id)
                                    return (
                                        <motion.div key={product.id}
                                            variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.22 } } }}>
                                            <ProductCard product={product as any} accountType={accountType} />
                                        </motion.div>
                                    )
                                })}
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}