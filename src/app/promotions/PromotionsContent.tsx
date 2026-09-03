/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/purity */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Tag } from "lucide-react"
import ProductCard from "@/components/card/ProductCard"
import { useAuth } from "@/context/AuthContext"
import type { PromotionsResponse, PromoProduct, LivePromotion } from "./actions"
import { getPromoCategories } from "./actions"

type Category = { id: number; name: string; slug: string; children?: Category[] }

const SORT_OPTIONS = [
    { value: "newest", label: "Par défaut" },
    { value: "price_asc", label: "Prix croissant" },
    { value: "price_desc", label: "Prix décroissant" },
    { value: "name_asc", label: "A → Z" },
]

function ChevronIcon({ open }: { open: boolean }) {
    return (
        <motion.svg animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.18 }}
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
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
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 cursor-pointer bg-[#F8F8F8] text-xs font-medium text-black hover:border-gray-300 transition-colors">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l4-4 4 4" /><path d="M7 5v14" /><path d="M21 15l-4 4-4-4" /><path d="M17 19V5" />
                </svg>
                {current?.label}
                <ChevronIcon open={open} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-gray-100 rounded-2xl shadow-lg z-30 overflow-hidden py-1">
                        {SORT_OPTIONS.map(opt => (
                            <button key={opt.value} onClick={() => { onChange(opt.value); setOpen(false) }}
                                className={`w-full text-left px-4 py-2.5 text-xs transition-colors cursor-pointer flex items-center justify-between ${value === opt.value ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-700 hover:bg-gray-50"}`}>
                                {opt.label}
                                {value === opt.value && (
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2.5" strokeLinecap="round">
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

function CategoryTree({ categories, selected, onSelect, openIds, onOpen, depth = 0 }: {
    categories: Category[]
    selected: number | null
    onSelect: (id: number | null) => void
    openIds: Set<number>
    onOpen: (id: number) => void
    depth?: number
}) {
    return (
        <div className={depth > 0 ? "ml-3 border-l border-gray-100 pl-2.5 mt-0.5" : ""}>
            {categories.map((cat) => {
                const hasChildren = cat.children && cat.children.length > 0
                const isOpen = openIds.has(cat.id)
                return (
                    <div key={cat.id}>
                        <div className="flex items-center gap-0.5 py-0.5">
                            <button
                                onClick={() => onSelect(selected === cat.id ? null : cat.id)}
                                className={`flex-1 text-left text-xs py-1.5 px-2.5 rounded-xl transition-colors ${selected === cat.id ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}
                            >
                                {cat.name.charAt(0).toUpperCase() + cat.name.slice(1).toLowerCase()}
                            </button>
                            {hasChildren && (
                                <button onClick={() => onOpen(cat.id)} className="p-1 text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0">
                                    <ChevronIcon open={isOpen} />
                                </button>
                            )}
                        </div>
                        <AnimatePresence>
                            {hasChildren && isOpen && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                    <CategoryTree categories={cat.children!} selected={selected} onSelect={onSelect} openIds={openIds} onOpen={onOpen} depth={depth + 1} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )
            })}
        </div>
    )
}

function FilterPanel({ promotions, categories, selectedPromo, onSelectPromo, selectedCategory, onSelectCategory, search, onSearch, initialOpenId }: {
    promotions: LivePromotion[]
    categories: Category[]
    selectedPromo: number | null
    onSelectPromo: (id: number | null) => void
    selectedCategory: number | null
    onSelectCategory: (id: number | null) => void
    search: string
    onSearch: (v: string) => void
    initialOpenId?: number | null
}) {
    const [openIds, setOpenIds] = useState<Set<number>>(new Set(initialOpenId ? [initialOpenId] : []))

    useEffect(() => {
        if (initialOpenId) setOpenIds(prev => new Set([...prev, initialOpenId]))
    }, [initialOpenId])

    const handleOpen = (id: number) => {
        setOpenIds(prev => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    return (
        <div className="space-y-6 pt-5">
            <div>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-3">Recherche</p>
                <div className="relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input type="text" placeholder="Rechercher..." value={search} onChange={(e) => onSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 bg-[#F8F8F8] text-xs text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/25 focus:border-[#295DA9] transition-all" />
                    {search && (
                        <button onClick={() => onSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            {promotions.length > 1 && (
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Promotions</p>
                        {selectedPromo !== null && (
                            <button onClick={() => onSelectPromo(null)} className="text-[11px] text-[#295DA9] hover:underline">Effacer</button>
                        )}
                    </div>
                    <button onClick={() => onSelectPromo(null)}
                        className={`w-full text-left text-xs py-1.5 px-2.5 rounded-xl mb-1 transition-colors ${selectedPromo === null ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}>
                        Toutes
                    </button>
                    {promotions.map(p => (
                        <button key={p.id} onClick={() => onSelectPromo(selectedPromo === p.id ? null : p.id)}
                            className={`w-full text-left text-xs py-1.5 px-2.5 rounded-xl transition-colors block mb-0.5 ${selectedPromo === p.id ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}>
                            <span className="truncate block">{p.title}</span>
                            <Countdown expiresAt={p.expiresAt} />
                        </button>
                    ))}
                </div>
            )}

            <div>
                <div className="flex items-center justify-between mb-3">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Catégories</p>
                    {selectedCategory !== null && (
                        <button onClick={() => onSelectCategory(null)} className="text-[11px] text-[#295DA9] hover:underline">Effacer</button>
                    )}
                </div>
                <button onClick={() => onSelectCategory(null)}
                    className={`w-full text-left text-xs py-1.5 px-2.5 rounded-xl mb-1 transition-colors ${selectedCategory === null ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}>
                    Toutes les catégories
                </button>
                <CategoryTree categories={categories} selected={selectedCategory} onSelect={onSelectCategory} openIds={openIds} onOpen={handleOpen} />
            </div>
        </div>
    )
}

type Props = { initialData: PromotionsResponse; initialCategoryId?: number | null }

export default function PromotionsContent({ initialData, initialCategoryId }: Props) {
    const { accountType } = useAuth()
    const router = useRouter()
    const [selectedPromo, setSelectedPromo] = useState<number | null>(null)
    const [selectedCategory, setSelectedCategory] = useState<number | null>(initialCategoryId ?? null)
    const [sort, setSort] = useState("newest")
    const [search, setSearch] = useState("")
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
    const [mobileSortOpen, setMobileSortOpen] = useState(false)
    const [categories, setCategories] = useState<Category[]>([])
    const [initialOpenId, setInitialOpenId] = useState<number | null>(null)

    const { promotions, products } = initialData

    const mobileCategories = Array.from(new Map(products.map(p => [p.category.id, p.category])).values())

    useEffect(() => {
        getPromoCategories().then((cats: Category[]) => {
            const promoCategoryIds = new Set(products.map(p => p.category.id))

            const filterTree = (cats: Category[]): Category[] => {
                return cats.reduce<Category[]>((acc, cat) => {
                    const filteredChildren = cat.children ? filterTree(cat.children) : []
                    const hasProduct = promoCategoryIds.has(cat.id)
                    const hasChildWithProduct = filteredChildren.length > 0
                    if (hasProduct || hasChildWithProduct) {
                        acc.push({ ...cat, children: filteredChildren })
                    }
                    return acc
                }, [])
            }

            const filtered = filterTree(cats)
            setCategories(filtered)

            if (initialCategoryId) {
                const findParent = (cats: Category[], targetId: number, parent: Category | null = null): Category | null => {
                    for (const cat of cats) {
                        if (cat.id === targetId) return parent
                        if (cat.children) {
                            const found = findParent(cat.children, targetId, cat)
                            if (found !== undefined) return found
                        }
                    }
                    return null
                }
                const parent = findParent(filtered, initialCategoryId)
                if (parent) setInitialOpenId(parent.id)
            }
        })
    }, [])

    const handleSelectCategory = (id: number | null) => {
        if (id) {
            const findCat = (cats: Category[], targetId: number): Category | null => {
                for (const cat of cats) {
                    if (cat.id === targetId) return cat
                    if (cat.children) { const found = findCat(cat.children, targetId); if (found) return found }
                }
                return null
            }
            const cat = findCat(categories, id)
            if (cat) router.push(`/promotions/product-category/${cat.slug}`)
        } else {
            router.push("/promotions")
        }
    }

    let filtered = products
    if (search) filtered = filtered.filter(p => p.title.toLowerCase().includes(search.toLowerCase()))
    if (selectedPromo !== null) {
        const promo = promotions.find(p => p.id === selectedPromo)
        if (promo) {
            const ids = new Set(promo.items.map(i => i.productId))
            filtered = filtered.filter(p => ids.has(p.id))
        }
    }
    if (selectedCategory !== null) filtered = filtered.filter(p => p.category.id === selectedCategory)
    if (sort === "price_asc") filtered = [...filtered].sort((a, b) => (a.variants[0]?.priceParticulier ?? 0) - (b.variants[0]?.priceParticulier ?? 0))
    else if (sort === "price_desc") filtered = [...filtered].sort((a, b) => (b.variants[0]?.priceParticulier ?? 0) - (a.variants[0]?.priceParticulier ?? 0))
    else if (sort === "name_asc") filtered = [...filtered].sort((a, b) => a.title.localeCompare(b.title))

    return (
        <div className="min-h-screen bg-white">
            <div className="lg:hidden fixed lg:pt-14 pt-24 left-0 right-0 z-[55] flex items-center justify-between px-4 py-2 border-b border-gray-100 bg-white">
                <div className="flex items-center gap-1.5 text-[10px] text-gray-400 min-w-0">
                    {promotions[0] && <Countdown expiresAt={promotions[0].expiresAt} />}
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => { setMobileFilterOpen(true); setMobileSortOpen(false) }}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-semibold border transition-all ${(selectedPromo !== null || selectedCategory !== null) ? "border-[#295DA9] text-[#295DA9] bg-[#295DA9]/5" : "border-gray-200 text-gray-500"}`}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
                            <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
                            <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
                        </svg>
                        Filtres
                        {(selectedPromo !== null || selectedCategory !== null) && <span className="w-1.5 h-1.5 rounded-full bg-[#295DA9]" />}
                    </button>
                    <button onClick={() => { setMobileSortOpen(true); setMobileFilterOpen(false) }}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-semibold border transition-all ${sort !== "newest" ? "border-[#295DA9] text-[#295DA9] bg-[#295DA9]/5" : "border-gray-200 text-gray-500"}`}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 9l4-4 4 4" /><path d="M7 5v14" /><path d="M21 15l-4 4-4-4" /><path d="M17 19V5" />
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
                            drag="y" dragConstraints={{ top: 0 }} dragElastic={{ top: 0, bottom: 0.3 }}
                            onDragEnd={(_: any, info: any) => { if (info.offset.y > 80) setMobileFilterOpen(false) }}
                            className="fixed bottom-0 left-0 right-0 z-[59] bg-white rounded-t-3xl max-h-[85vh] flex flex-col lg:hidden">
                            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mt-3 mb-1" />
                            <div className="flex-shrink-0 px-5 pb-3 border-b border-gray-100">
                                <div className="flex items-center justify-between">
                                    <p className="font-bold text-sm text-black">Filtres</p>
                                    <div className="flex items-center gap-3">
                                        {(selectedPromo !== null || selectedCategory !== null) && (
                                            <button onClick={() => { setSelectedPromo(null); setSelectedCategory(null) }} className="text-xs text-gray-400 hover:text-black">Effacer</button>
                                        )}
                                        <button onClick={() => setMobileFilterOpen(false)} className="px-4 py-1.5 rounded-full text-xs font-semibold text-white bg-[#295DA9]">
                                            Appliquer
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto px-4 py-3" style={{ paddingBottom: 90 }}>
                                <div className="relative mb-4">
                                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                                    </svg>
                                    <input type="text" placeholder="Rechercher..." value={search} onChange={e => setSearch(e.target.value)}
                                        className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-gray-200 bg-[#F8F8F8] text-xs text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/25 focus:border-[#295DA9] transition-all" />
                                    {search && (
                                        <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                                {promotions.length > 1 && (
                                    <div className="mb-4">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Promotions</p>
                                        <button onClick={() => setSelectedPromo(null)}
                                            className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold mb-1 transition-all ${selectedPromo === null ? "bg-[#295DA9] text-white" : "bg-gray-50 text-gray-700 hover:bg-gray-100"}`}>
                                            Toutes les promotions
                                        </button>
                                        {promotions.map(p => (
                                            <button key={p.id} onClick={() => { setSelectedPromo(selectedPromo === p.id ? null : p.id); setMobileFilterOpen(false) }}
                                                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${selectedPromo === p.id ? "text-[#295DA9] bg-[#295DA9]/5" : "text-gray-700 hover:bg-gray-50"}`}>
                                                {p.title}
                                            </button>
                                        ))}
                                    </div>
                                )}
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Catégories</p>
                                <button onClick={() => { handleSelectCategory(null); setMobileFilterOpen(false) }}
                                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold mb-1 transition-all ${selectedCategory === null ? "bg-[#295DA9] text-white" : "bg-gray-50 text-gray-700 hover:bg-gray-100"}`}>
                                    Toutes les catégories
                                </button>
                                {mobileCategories.map(cat => (
                                    <button key={cat.id} onClick={() => { handleSelectCategory(selectedCategory === cat.id ? null : cat.id); setMobileFilterOpen(false) }}
                                        className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${selectedCategory === cat.id ? "text-[#295DA9] bg-[#295DA9]/5" : "text-gray-700 hover:bg-gray-50"}`}>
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
                            drag="y" dragConstraints={{ top: 0 }} dragElastic={{ top: 0, bottom: 0.3 }}
                            onDragEnd={(_: any, info: any) => { if (info.offset.y > 80) setMobileSortOpen(false) }}
                            className="fixed bottom-0 left-0 right-0 z-[59] bg-white rounded-t-3xl lg:hidden">
                            <div className="px-5 pt-0" style={{ paddingBottom: 90 }}>
                                <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5 mt-3" />
                                <p className="font-bold text-sm text-black mb-3">Trier par</p>
                                <div className="space-y-1.5">
                                    {SORT_OPTIONS.map(option => (
                                        <button key={option.value} onClick={() => { setSort(option.value); setMobileSortOpen(false) }}
                                            className={`w-full text-left px-3 py-3 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${sort === option.value ? "bg-[#295DA9]/5 text-[#295DA9] font-semibold" : "text-gray-700 hover:bg-gray-50"}`}>
                                            {option.label}
                                            {sort === option.value && (
                                                <div className="w-4 h-4 rounded-full flex items-center justify-center bg-[#295DA9]">
                                                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round">
                                                        <polyline points="20,6 9,17 4,12" />
                                                    </svg>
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
                    <span className="text-[10px] text-gray-400 font-medium uppercase tracking-[0.18em]">Accueil</span>
                    <span className="text-gray-300 text-[10px]">/</span>
                    <span className="text-[10px] text-[#295DA9] font-semibold uppercase tracking-[0.18em] flex items-center gap-1">
                        <Tag size={10} /> Promotions
                    </span>
                </div>

                <div className="flex gap-8">
                    <aside className="hidden lg:block" style={{ width: "20%", flexShrink: 0 }}>
                        <div className="sticky top-20">
                            <FilterPanel
                                promotions={promotions}
                                categories={categories}
                                selectedPromo={selectedPromo}
                                onSelectPromo={setSelectedPromo}
                                selectedCategory={selectedCategory}
                                onSelectCategory={handleSelectCategory}
                                search={search}
                                onSearch={setSearch}
                                initialOpenId={initialOpenId}
                            />
                        </div>
                    </aside>

                    <div className="flex-1 min-w-0 mt-6 lg:mt-0" style={{ width: "80%" }}>
                        <div className="hidden lg:flex justify-between items-center mb-5">
                            <div className="flex flex-col gap-1">
                                {promotions[0] && (
                                    <h2 className="text-base font-bold text-gray-900">{promotions[0].title}</h2>
                                )}
                                <div className="flex items-center gap-2">
                                    <Tag size={12} className="text-[#295DA9]" />
                                    <p className="text-xs text-gray-400">{filtered.length} produit{filtered.length !== 1 ? "s" : ""} en promotion</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {promotions[0] && (
                                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-[#F8F8F8]">
                                        <Countdown expiresAt={promotions[0].expiresAt} />
                                    </div>
                                )}
                                <SortDropdown value={sort} onChange={setSort} />
                            </div>
                        </div>

                        {filtered.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 text-center">
                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4">
                                    <Tag size={60} className="text-[#103D67]" />
                                </div>
                                <p className="text-sm font-bold text-black">Aucun produit en promotion</p>
                                <p className="text-xs text-gray-400 mt-1">Revenez bientôt pour nos prochaines offres</p>
                                {(selectedPromo !== null || selectedCategory !== null || search) && (
                                    <button onClick={() => { setSelectedPromo(null); setSelectedCategory(null); setSearch("") }}
                                        className="mt-5 px-6 py-2 rounded-full text-xs font-semibold text-white bg-[#295DA9]">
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
                                {filtered.map(product => (
                                    <motion.div key={product.id}
                                        variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.22 } } }}>
                                        <ProductCard product={product as any} accountType={accountType} />
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}