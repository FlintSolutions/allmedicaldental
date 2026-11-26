/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import { useEffect, useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import ProductCard from "@/components/card/ProductCard"
import { getProducts, getCategories, type Product, type Category } from "./actions"
import { useAuth } from "@/context/AuthContext"

const SORT_OPTIONS = [
    { value: "newest", label: "Plus récents" },
    { value: "price_asc", label: "Prix croissant" },
    { value: "price_desc", label: "Prix décroissant" },
    { value: "name_asc", label: "A → Z" },
]

const LIMIT = 20

function ChevronIcon({ open }: { open: boolean }) {
    return (
        <motion.svg
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.18 }}
            width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
        >
            <polyline points="6,9 12,15 18,9" />
        </motion.svg>
    )
}

function SortDropdown({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const current = SORT_OPTIONS.find((o) => o.value === value)
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [])
    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen((o) => !o)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 cursor-pointer bg-[#F8F8F8] text-xs font-medium text-black hover:border-gray-300 transition-colors"
            >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9l4-4 4 4" /><path d="M7 5v14" /><path d="M21 15l-4 4-4-4" /><path d="M17 19V5" />
                </svg>
                {current?.label}
                <ChevronIcon open={open} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-gray-100 rounded-2xl shadow-lg z-30 overflow-hidden py-1"
                    >
                        {SORT_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => { onChange(opt.value); setOpen(false) }}
                                className={`w-full text-left px-4 py-2.5 text-xs transition-colors cursor-pointer flex items-center justify-between ${value === opt.value ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-700 hover:bg-gray-50"}`}
                            >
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
                                <button
                                    onClick={() => onOpen(cat.id)}
                                    className="p-1 text-gray-300 hover:text-gray-500 transition-colors flex-shrink-0"
                                >
                                    <ChevronIcon open={isOpen} />
                                </button>
                            )}
                        </div>
                        <AnimatePresence>
                            {hasChildren && isOpen && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                >
                                    <CategoryTree
                                        categories={cat.children!}
                                        selected={selected}
                                        onSelect={onSelect}
                                        openIds={openIds}
                                        onOpen={onOpen}
                                        depth={depth + 1}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )
            })}
        </div>
    )
}

function FilterPanel({ categories, selected, onSelectCategory, search, onSearch, initialOpenId }: {
    categories: Category[]
    selected: number | null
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
                    <input
                        type="text"
                        placeholder="Rechercher..."
                        value={search}
                        onChange={(e) => onSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-200 bg-[#F8F8F8] text-xs text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/25 focus:border-[#295DA9] transition-all"
                    />
                    {search && (
                        <button onClick={() => onSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            <div>
                <div className="flex items-center justify-between mb-3">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Catégories</p>
                    {selected && (
                        <button onClick={() => onSelectCategory(null)} className="text-[11px] text-[#295DA9] hover:underline">Effacer</button>
                    )}
                </div>
                <button
                    onClick={() => onSelectCategory(null)}
                    className={`w-full text-left text-xs py-1.5 px-2.5 rounded-xl mb-1 transition-colors ${!selected ? "text-[#295DA9] font-semibold bg-[#295DA9]/5" : "text-gray-600 hover:text-black hover:bg-gray-50"}`}
                >
                    Tous les produits
                </button>
                <CategoryTree
                    categories={categories}
                    selected={selected}
                    onSelect={onSelectCategory}
                    openIds={openIds}
                    onOpen={handleOpen}
                />
            </div>
        </div>
    )
}

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
    const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
        .reduce<(number | "...")[]>((acc, p, idx, arr) => {
            if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("...")
            acc.push(p)
            return acc
        }, [])
    return (
        <div className="flex items-center justify-center gap-1.5 mt-10">
            <button onClick={() => onChange(Math.max(1, page - 1))} disabled={page === 1} className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-medium text-black disabled:opacity-30 hover:bg-gray-50 transition-colors">←</button>
            {pages.map((p, i) =>
                p === "..." ? (
                    <span key={`d${i}`} className="px-1.5 text-gray-400 text-xs">…</span>
                ) : (
                    <button key={p} onClick={() => onChange(p as number)} className="w-8 h-8 rounded-xl text-xs font-semibold transition-all"
                        style={{ backgroundColor: page === p ? "#295DA9" : "transparent", color: page === p ? "white" : "#111", border: page === p ? "none" : "1px solid #e5e7eb" }}>
                        {p}
                    </button>
                )
            )}
            <button onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-medium text-black disabled:opacity-30 hover:bg-gray-50 transition-colors">→</button>
        </div>
    )
}

function findCategoryById(cats: Category[], id: number): Category | null {
    for (const cat of cats) {
        if (cat.id === id) return cat
        if (cat.children) { const found = findCategoryById(cat.children, id); if (found) return found }
    }
    return null
}

function findCategoryBySlug(cats: Category[], slug: string): Category | null {
    for (const cat of cats) {
        if (cat.slug === slug) return cat
        if (cat.children) { const found = findCategoryBySlug(cat.children, slug); if (found) return found }
    }
    return null
}

function MobileDrawers({ categories, selectedCategory, onSelectCategory, sort, onSort, total, loading }: {
    categories: Category[]
    selectedCategory: number | null
    onSelectCategory: (id: number | null) => void
    sort: string
    onSort: (v: string) => void
    total: number
    loading: boolean
}) {
    const [filterOpen, setFilterOpen] = useState(false)
    const [sortOpen, setSortOpen] = useState(false)
    const [openCats, setOpenCats] = useState<number | null>(null)
    const hasFilter = selectedCategory !== null
    const activeSort = SORT_OPTIONS.find(o => o.value === sort)

    const toggleCat = (id: number) => {
        setOpenCats(prev => prev === id ? null : id)
    }

    return (
        <>
            <div className="lg:hidden fixed pt-24 left-0 right-0 z-[55] flex items-center justify-between px-4 py-2 border-b border-gray-100 bg-white">
                <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                    <span>Accueil</span>
                    <span>/</span>
                    <span className="text-[#295DA9] font-semibold">Boutique</span>
                    {!loading && <span className="text-gray-300 ml-1">({total})</span>}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => { setFilterOpen(true); setSortOpen(false) }}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-semibold border transition-all ${hasFilter ? "border-[#295DA9] text-[#295DA9] bg-[#295DA9]/5" : "border-gray-200 text-gray-500"}`}
                    >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                            <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
                            <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
                            <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
                        </svg>
                        Filtres
                        {hasFilter && <span className="w-1.5 h-1.5 rounded-full bg-[#295DA9]" />}
                    </button>
                    <button
                        onClick={() => { setSortOpen(true); setFilterOpen(false) }}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-semibold border transition-all ${sort !== "newest" ? "border-[#295DA9] text-[#295DA9] bg-[#295DA9]/5" : "border-gray-200 text-gray-500"}`}
                    >
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 9l4-4 4 4" /><path d="M7 5v14" /><path d="M21 15l-4 4-4-4" /><path d="M17 19V5" />
                        </svg>
                        {activeSort?.label}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {filterOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFilterOpen(false)} className="fixed inset-0 bg-black/50 z-[58] lg:hidden" />
                        <motion.div
                            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 32, stiffness: 320 }}
                            drag="y" dragConstraints={{ top: 0 }} dragElastic={{ top: 0, bottom: 0.3 }}
                            onDragEnd={(_, info) => { if (info.offset.y > 80) setFilterOpen(false) }}
                            className="fixed bottom-0 left-0 right-0 z-[59] bg-white rounded-t-3xl max-h-[85vh] flex flex-col lg:hidden"
                            style={{ maxHeight: "min(85dvh, calc(100dvh - 100px - env(safe-area-inset-top)))" }}
                        >
                            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mt-3 mb-1" />
                            <div className="flex-shrink-0 px-5 pb-3 border-b border-gray-100">
                                <div className="flex items-center justify-between">
                                    <p className="font-bold text-sm text-black">Catégories</p>
                                    <div className="flex items-center gap-3">
                                        {selectedCategory && (
                                            <button onClick={() => onSelectCategory(null)} className="text-xs text-gray-400 hover:text-black">Effacer</button>
                                        )}
                                        <button onClick={() => setFilterOpen(false)} className="px-4 py-1.5 rounded-full text-xs font-semibold text-white bg-[#295DA9]">
                                            Appliquer
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto px-4 py-3" style={{ paddingBottom: 90 }}>
                                <button
                                    onClick={() => { onSelectCategory(null); setFilterOpen(false) }}
                                    className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold mb-2 transition-all ${!selectedCategory ? "bg-[#295DA9] text-white" : "bg-gray-50 text-gray-700 hover:bg-gray-100"}`}
                                >
                                    Tous les produits
                                </button>
                                <div className="space-y-1">
                                    {categories.map(cat => (
                                        <div key={cat.id} className="rounded-xl overflow-hidden border border-gray-100">
                                            <div className="flex items-center">
                                                <button
                                                    onClick={() => { onSelectCategory(selectedCategory === cat.id ? null : cat.id); if (!cat.children?.length) setFilterOpen(false) }}
                                                    className={`flex-1 text-left px-3 py-2.5 text-xs font-semibold transition-all ${selectedCategory === cat.id ? "text-[#295DA9]" : "text-gray-700"}`}
                                                >
                                                    {cat.name.charAt(0).toUpperCase() + cat.name.slice(1).toLowerCase()}
                                                </button>
                                                {cat.children && cat.children.length > 0 && (
                                                    <button onClick={() => toggleCat(cat.id)} className="px-3 py-2.5 text-gray-400">
                                                        <ChevronIcon open={openCats === cat.id} />
                                                    </button>
                                                )}
                                            </div>
                                            <AnimatePresence>
                                                {cat.children && cat.children.length > 0 && openCats === cat.id && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.18 }} className="overflow-hidden border-t border-gray-100"
                                                    >
                                                        <div className="px-2 py-2 space-y-0.5 bg-gray-50">
                                                            {cat.children.map(child => (
                                                                <button
                                                                    key={child.id}
                                                                    onClick={() => { onSelectCategory(selectedCategory === child.id ? null : child.id); setFilterOpen(false) }}
                                                                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between ${selectedCategory === child.id ? "bg-[#295DA9] text-white" : "text-gray-600 hover:bg-white hover:text-black"}`}
                                                                >
                                                                    <span>{child.name.charAt(0).toUpperCase() + child.name.slice(1).toLowerCase()}</span>
                                                                    {selectedCategory === child.id && (
                                                                        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                                                                            <polyline points="20,6 9,17 4,12" />
                                                                        </svg>
                                                                    )}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {sortOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSortOpen(false)} className="fixed inset-0 bg-black/50 z-[58] lg:hidden" />
                        <motion.div
                            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 32, stiffness: 320 }}
                            drag="y" dragConstraints={{ top: 0 }} dragElastic={{ top: 0, bottom: 0.3 }}
                            onDragEnd={(_, info) => { if (info.offset.y > 80) setSortOpen(false) }}
                            className="fixed bottom-0 left-0 right-0 z-[59] bg-white rounded-t-3xl max-h-[85vh] flex flex-col lg:hidden"
                            style={{ maxHeight: "min(85dvh, calc(100dvh - 100px - env(safe-area-inset-top)))" }}
                        >
                            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mt-3 mb-1" />
                            <div className="flex-1 overflow-y-auto px-5 pb-4" style={{ paddingBottom: 90 }}>
                                <p className="font-bold text-sm text-black mb-3">Trier par</p>
                                <div className="space-y-1.5">
                                    {SORT_OPTIONS.map((option) => (
                                        <button
                                            key={option.value}
                                            onClick={() => { onSort(option.value); setSortOpen(false) }}
                                            className={`w-full text-left px-3 py-3 rounded-xl text-xs font-medium transition-colors flex items-center justify-between ${sort === option.value ? "bg-[#295DA9]/5 text-[#295DA9] font-semibold" : "text-gray-700 hover:bg-gray-50"}`}
                                        >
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
        </>
    )
}

export default function BoutiqueContent({ initialSlug }: { initialSlug?: string }) {
    const [products, setProducts] = useState<Product[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
    const [sort, setSort] = useState("newest")
    const [page, setPage] = useState(1)
    const [cols, setCols] = useState<4 | 5>(4)
    const [initialOpenId, setInitialOpenId] = useState<number | null>(null)
    const { accountType } = useAuth()
    const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
    const categoriesRef = useRef<Category[]>([])
    const requestIdRef = useRef(0)
    const skipInitialSearchEffect = useRef(true)
    const skipInitialPageEffect = useRef(true)
    // Always holds the current category so delayed callbacks never use a stale value
    const selectedCategoryRef = useRef<number | null>(null)
    selectedCategoryRef.current = selectedCategory

    async function load(s: string, cat: number | null, p: number, so: string) {
        const requestId = ++requestIdRef.current
        setLoading(true)
        const [data] = await Promise.all([
            getProducts({ search: s || undefined, categoryId: cat ?? undefined, page: p, limit: LIMIT, sort: so }),
            new Promise((r) => setTimeout(r, 500)),
        ])
        // Ignore stale responses: only the latest request may update the list
        if (requestId !== requestIdRef.current) return
        setProducts(data.products)
        setTotal(data.total)
        setLoading(false)
    }

    const buildCategoryPath = (cats: Category[], targetId: number, path: Category[] = []): Category[] | null => {
        for (const cat of cats) {
            const current = [...path, cat]
            if (cat.id === targetId) return current
            if (cat.children) {
                const found = buildCategoryPath(cat.children, targetId, current)
                if (found) return found
            }
        }
        return null
    }

    const updateUrl = (cat: number | null) => {
        if (cat) {
            const pathCats = buildCategoryPath(categoriesRef.current, cat)
            if (pathCats) {
                const slugPath = pathCats.map(c => c.slug).join("/")
                window.history.replaceState({}, "", `/product-category/${slugPath}`)
            } else {
                window.history.replaceState({}, "", `/boutique`)
            }
        } else {
            window.history.replaceState({}, "", `/boutique`)
        }
    }

    const handleSelectCategory = (id: number | null) => {
        selectedCategoryRef.current = id
        setSelectedCategory(id)
        setPage(1)
        updateUrl(id)
        load(search, id, 1, sort)
    }

    const findParentCategory = (cats: Category[], targetId: number, parent: Category | null = null): Category | null => {
        for (const cat of cats) {
            if (cat.id === targetId) return parent
            if (cat.children) {
                const found = findParentCategory(cat.children, targetId, cat)
                if (found !== undefined) return found
            }
        }
        return null
    }

    useEffect(() => {
        getCategories().then((cats) => {
            categoriesRef.current = cats
            setCategories(cats)
            const catId = initialSlug ? (findCategoryBySlug(cats, initialSlug)?.id ?? null) : null
            selectedCategoryRef.current = catId
            setSelectedCategory(catId)
            if (catId) {
                const parent = findParentCategory(cats, catId)
                if (parent) setInitialOpenId(parent.id)
            }
            load("", catId, 1, "newest")
        })
    }, [])

    useEffect(() => {
        // The initial load is handled by the categories effect above
        if (skipInitialSearchEffect.current) { skipInitialSearchEffect.current = false; return }
        if (searchTimeout.current) clearTimeout(searchTimeout.current)
        searchTimeout.current = setTimeout(() => {
            if (categoriesRef.current.length === 0) return
            setPage(1)
            load(search, selectedCategoryRef.current, 1, sort)
        }, 350)
        return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current) }
    }, [search, sort])

    useEffect(() => {
        if (skipInitialPageEffect.current) { skipInitialPageEffect.current = false; return }
        if (categoriesRef.current.length === 0) return
        load(search, selectedCategory, page, sort)
    }, [page])

    const totalPages = Math.ceil(total / LIMIT)

    const handlePageChange = (p: number) => {
        setPage(p)
        window.scrollTo({ top: 0, behavior: "smooth" })
    }

    const gridClass = cols === 4
        ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3"
        : "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3"

    return (
        <div className="min-h-screen bg-white ">
            <MobileDrawers
                categories={categories}
                selectedCategory={selectedCategory}
                onSelectCategory={handleSelectCategory}
                sort={sort}
                onSort={(v) => { setSort(v); setPage(1) }}
                total={total}
                loading={loading}
            />

            <div className="w-[90%] mx-auto pt-6 pb-24 sm:pb-10" style={{ paddingTop: "calc(56px + 44px + 16px)" }}>
                <div className="hidden lg:flex items-center gap-2 mb-5">
                    <span className="text-[10px] text-gray-400 font-medium uppercase tracking-[0.18em]">Accueil</span>
                    <span className="text-gray-300 text-[10px]">/</span>
                    <span className="text-[10px] text-[#295DA9] font-semibold uppercase tracking-[0.18em]">Boutique</span>
                </div>

                <div className="flex gap-8">
                    <aside className="hidden lg:block" style={{ width: "20%", flexShrink: 0 }}>
                        <div className="sticky top-20">
                            <FilterPanel
                                categories={categories}
                                selected={selectedCategory}
                                onSelectCategory={handleSelectCategory}
                                search={search}
                                onSearch={setSearch}
                                initialOpenId={initialOpenId}
                            />
                        </div>
                    </aside>

                    <div className="flex-1 min-w-0 mt-6 lg:mt-0" style={{ width: "80%" }}>
                        <div className="hidden lg:flex justify-between items-center mb-5">
                            <p className="text-xs text-gray-400">
                                {loading ? "Chargement..." : `${total} résultat${total !== 1 ? "s" : ""}`}
                            </p>
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1 border border-gray-200 rounded-xl p-1 bg-[#F8F8F8]">
                                    <button
                                        onClick={() => setCols(4)}
                                        title="4 colonnes"
                                        className={`p-1.5 rounded-lg transition-colors ${cols === 4 ? "bg-white shadow-sm text-[#295DA9]" : "text-gray-400 hover:text-gray-600"}`}
                                    >
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
                                            <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => setCols(5)}
                                        title="5 colonnes"
                                        className={`p-1.5 rounded-lg transition-colors ${cols === 5 ? "bg-white shadow-sm text-[#295DA9]" : "text-gray-400 hover:text-gray-600"}`}
                                    >
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="1" y="3" width="3.5" height="18" rx="1" /><rect x="5.5" y="3" width="3.5" height="18" rx="1" />
                                            <rect x="10" y="3" width="3.5" height="18" rx="1" /><rect x="14.5" y="3" width="3.5" height="18" rx="1" />
                                            <rect x="19" y="3" width="3.5" height="18" rx="1" />
                                        </svg>
                                    </button>
                                </div>
                                <SortDropdown value={sort} onChange={(v) => { setSort(v); setPage(1) }} />
                            </div>
                        </div>

                        {loading ? (
                            <div className={gridClass}>
                                {Array.from({ length: 10 }).map((_, i) => (
                                    <div key={i} className="rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                                        <div className="aspect-square bg-gray-100" />
                                        <div className="p-3 space-y-2">
                                            <div className="h-2.5 bg-gray-100 rounded-lg w-3/4" />
                                            <div className="h-2.5 bg-gray-100 rounded-lg w-1/2" />
                                            <div className="h-2.5 bg-gray-100 rounded-lg w-2/3" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : products.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 text-center">
                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4">
                                    <svg  height="40" viewBox="0 0 24 24" fill="none" stroke="#103D67" strokeWidth="1.5">
                                        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                                    </svg>
                                </div>
                                <p className="text-sm font-bold text-black">Aucun produit trouvé</p>
                                <p className="text-xs text-gray-400 mt-1">Essayez de modifier vos filtres</p>
                                <button
                                    onClick={() => { setSearch(""); handleSelectCategory(null) }}
                                    className="mt-5 px-6 py-2 rounded-full text-xs font-semibold text-white bg-[#295DA9]"
                                >
                                    Réinitialiser les filtres
                                </button>
                            </div>
                        ) : (
                            <>
                                <motion.div
                                    className={gridClass}
                                    initial="hidden"
                                    animate="visible"
                                    variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.035 } } }}
                                >
                                    {products.map((product) => (
                                        <motion.div
                                            key={product.id}
                                            variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.22 } } }}
                                        >
                                            <ProductCard product={product} accountType={accountType} rating={4} reviewCount={0} />
                                        </motion.div>
                                    ))}
                                </motion.div>
                                {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}