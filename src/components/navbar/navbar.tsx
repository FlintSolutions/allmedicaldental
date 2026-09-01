/* eslint-disable react-hooks/immutability */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import { useEffect, useRef, useState, useCallback } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Search, User, Heart, ShoppingCart, X, FileText } from "lucide-react"
import { NavCategory, NavUser, logoutAction } from "./navbar.actions"
import { useAuth } from "@/context/AuthContext"
import { useCart } from "@/context/CartContext"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

type SearchProduct = {
  id: number
  title: string
  slug: string
  images: { url: string; isPrimary: boolean }[]
  variants: {
    id: number
    priceParticulier: number
    discountParticulier: number | null
    pricingTiers: { minQty: number; maxQty: number | null; pricePro: number; discountPro: number | null }[]
    isActive: boolean
  }[]
}

const BANNER_PATHS = ["/boutique", "/panier", "/checkout", "/promotions", "/ventes-flash", "/product-category"]

type Props = {
  user: NavUser | null
  categories: NavCategory[]
  showPromo: boolean
  showFlash: boolean
  shippingThreshold: number
}

const Logo = ({ width = 100, height = 10, color = "white" }: { width?: number; height?: number; color?: string }) => (
  <svg width={width} height={height} viewBox="0 0 182 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M62.0277 17.0165V0.437988H62.3917C63.6047 0.437988 64.7774 0.437988 65.9904 0.437988C66.2735 0.437988 66.3948 0.518854 66.5161 0.761467C68.2548 4.11761 70.034 7.51419 71.8131 10.8703C71.8536 10.9512 71.9344 11.0725 72.0153 11.1938C72.0962 11.0725 72.1366 10.9916 72.1771 10.8703C73.9562 7.51419 75.7354 4.11761 77.4741 0.761467C77.5954 0.518854 77.7167 0.437988 77.9998 0.437988C79.2128 0.437988 80.3855 0.437988 81.5985 0.437988H81.9624V17.0165H78.0402V7.95899C78.0402 7.95899 77.9998 7.95899 77.9593 7.95899C77.9189 8.03986 77.838 8.16116 77.7976 8.24203C76.5441 10.466 75.331 12.6899 74.0775 14.9543C73.9562 15.1969 73.7945 15.2778 73.5114 15.2778C72.5005 15.2778 71.4896 15.2778 70.4383 15.2778C70.1553 15.2778 70.034 15.1969 69.8722 14.9543C68.6592 12.7304 67.4057 10.5064 66.1522 8.24203C66.1117 8.16116 66.0309 8.0803 65.95 7.95899V17.0165H61.9873H62.0277Z" fill={color} />
    <path d="M100.644 17.0571V6.82688H104.606V13.4987C104.687 13.4987 104.768 13.4987 104.849 13.4987C106.547 13.4987 108.245 13.4987 109.944 13.4987C111.399 13.4987 112.653 12.9731 113.704 11.8813C115.443 10.1022 115.241 6.82688 113.3 5.2499C112.208 4.36032 110.995 3.9964 109.62 3.9964C106.79 3.9964 103.919 3.9964 101.088 3.9964H100.684V0.478516C100.765 0.478516 100.846 0.478516 100.886 0.478516C104 0.478516 107.113 0.478516 110.227 0.478516C112.693 0.518951 114.917 1.40853 116.656 3.22812C118.152 4.80511 118.799 6.70557 118.799 8.84865C118.799 12.6092 116.373 15.3588 113.138 16.491C112.046 16.8549 110.914 17.0571 109.782 17.0571C106.83 17.0571 103.878 17.0571 100.886 17.0571C100.805 17.0571 100.724 17.0571 100.644 17.0571Z" fill={color} />
    <path d="M0.0404349 17.0571C0.121306 16.8953 0.161742 16.8144 0.202177 16.7336C2.83048 11.4365 5.45879 6.09904 8.04666 0.801995C8.16797 0.559382 8.28927 0.478516 8.53189 0.478516C9.58321 0.478516 10.6345 0.478516 11.7263 0.478516C11.9689 0.478516 12.0498 0.559379 12.1711 0.761557C14.7994 6.09904 17.4277 11.4365 20.056 16.774C20.0964 16.8549 20.1369 16.9762 20.1773 17.0975C20.056 17.0975 19.9751 17.0975 19.8943 17.0975C18.6812 17.0975 17.4681 17.0975 16.2551 17.0975C16.0529 17.0975 15.9316 17.0166 15.8507 16.8549C15.3655 15.8036 14.8398 14.7927 14.3546 13.7414C14.2737 13.5392 14.1524 13.4583 13.9098 13.4583C11.3624 13.4583 8.7745 13.4583 6.22707 13.4583C6.02489 13.4583 5.90358 13.5392 5.78228 13.7414C5.29705 14.7522 4.81182 15.7631 4.3266 16.8144C4.24573 17.0166 4.12442 17.0975 3.92224 17.0975C2.62831 17.0975 1.33437 17.0975 0 17.0975M12.5754 9.89998C11.7667 8.20169 10.958 6.54383 10.1493 4.84554C9.3406 6.54383 8.53189 8.20169 7.72318 9.89998H12.5754Z" fill={color} />
    <path d="M144.112 3.22799C143.263 4.23888 142.454 5.1689 141.605 6.13935C141.524 6.09891 141.484 6.01804 141.444 5.97761C139.867 4.19845 137.885 3.63235 135.621 3.87496C134.731 3.95583 133.882 4.19844 133.073 4.64323C131.496 5.53281 130.647 6.86719 130.647 8.72722C130.647 10.5468 131.416 12.0025 133.033 12.8112C135.54 14.0647 138.007 14.0243 140.392 12.4877C140.837 12.2047 141.161 11.8003 141.605 11.396C142.414 12.326 143.263 13.2964 144.112 14.3073C143.304 15.116 142.414 15.8034 141.403 16.3291C139.705 17.2591 137.845 17.5826 135.944 17.4613C134.044 17.34 132.265 16.8547 130.647 15.8034C128.545 14.4286 127.17 12.4877 126.846 9.94028C126.402 6.30109 127.776 3.43017 130.89 1.52971C134.529 -0.694246 139.624 -0.572947 143.263 2.41928C143.546 2.66189 143.829 2.94494 144.153 3.22799" fill={color} />
    <path d="M165.381 17.057C164.007 17.057 162.672 17.057 161.378 17.057C161.136 17.057 161.095 16.8953 161.055 16.7336C159.478 13.4987 157.941 10.2235 156.364 6.98862C156.041 6.30121 155.677 5.57336 155.313 4.80509C155.232 4.96683 155.151 5.08815 155.111 5.16902C153.291 8.96995 151.431 12.8113 149.612 16.6123C149.49 16.8953 149.329 17.0166 149.005 16.9762C147.873 16.9762 146.7 16.9762 145.568 16.9762H145.204C145.245 16.8549 145.285 16.7336 145.325 16.6527C147.954 11.3152 150.582 6.01816 153.21 0.680677C153.332 0.438064 153.453 0.357189 153.696 0.397624C154.747 0.397624 155.839 0.397624 156.89 0.397624C157.092 0.397624 157.173 0.438062 157.294 0.640239C159.963 6.01816 162.591 11.3961 165.26 16.774C165.26 16.8549 165.301 16.8953 165.341 17.0166" fill={color} />
    <path d="M26.1615 13.4987H36.796V17.0166H22.2393V0.478516H26.1615V13.4987Z" fill={color} />
    <path d="M53.4556 13.4988V17.0167H38.8584V0.276367H42.7806V13.4988H53.4556Z" fill={color} />
    <path d="M171.325 13.4987H182V17.0166H167.402V0.478516H171.325V13.4987Z" fill={color} />
    <path d="M124.703 0.478516H120.781V17.0571H124.703V0.478516Z" fill={color} />
    <path d="M98.6216 13.4988H84.0244V17.0167H98.6216V13.4988Z" fill={color} />
    <path d="M98.5812 0.478516H84.0244V3.9964H98.5812V0.478516Z" fill={color} />
    <path d="M96.8425 6.98853H84.0244V10.5064H96.8425V6.98853Z" fill={color} />
  </svg>
)

function DevisIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14,2 14,8 20,8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10,9 9,9 8,9" />
    </svg>
  )
}

export default function Navbar({ user, categories, showPromo, showFlash, shippingThreshold }: Props) {
  const pathname = usePathname()
  const showBanner = BANNER_PATHS.some(p => pathname.startsWith(p))
  const menuLinks = [
    { label: "Accueil", href: "/" },
    { label: "Boutique", href: "/boutique" },
    { label: "Catégories", href: null },
    ...(showPromo ? [{ label: "Promotions", href: "/promotions" }] : []),
    ...(showFlash ? [{ label: "Ventes flash", href: "/ventes-flash" }] : []),
    { label: "Blog", href: "/blog" },
  ]
  const router = useRouter()
  const { isPro } = useAuth()
  const { count } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchProduct[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const carouselRef = useRef<HTMLDivElement>(null)
  const isHomepage = pathname === "/"
  const isWhitePage = pathname !== "/" || scrolled || categoriesOpen

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50)
    }
  }, [searchOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeSearch()
        setCategoriesOpen(false)
        setUserMenuOpen(false)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setSearchResults([])
      setHasSearched(false)
      return
    }
    setSearchLoading(true)
    setHasSearched(true)
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`)
      const data = await res.json()
      setSearchResults(data.products ?? [])
    } catch {
      setSearchResults([])
    }
    setSearchLoading(false)
  }, [])

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    if (!searchQuery.trim()) {
      setSearchResults([])
      setHasSearched(false)
      setSearchLoading(false)
      return
    }
    setSearchLoading(true)
    searchTimeout.current = setTimeout(() => doSearch(searchQuery), 400)
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current) }
  }, [searchQuery, doSearch])

  const closeSearch = () => {
    setSearchOpen(false)
    setSearchQuery("")
    setSearchResults([])
    setHasSearched(false)
    setSearchLoading(false)
  }

  const handleCategoriesEnter = () => {
    if (leaveTimerRef.current) clearTimeout(leaveTimerRef.current)
    setCategoriesOpen(true)
  }

  const handleCategoriesLeave = () => {
    leaveTimerRef.current = setTimeout(() => setCategoriesOpen(false), 120)
  }

  const handleLogout = async () => {
    await logoutAction()
    window.location.replace("/")
  }

  const handleUserClick = () => {
    if (!user) { router.push("/connexion"); return }
    setUserMenuOpen(!userMenuOpen)
  }

  const getProductPrice = (product: SearchProduct) => {
    const v = product.variants.find(v => v.isActive) ?? product.variants[0]
    if (!v) return null
    if (isPro && v.pricingTiers?.length) {
      const tier = v.pricingTiers[0]
      const price = tier.discountPro ? Math.round(tier.pricePro * (1 - tier.discountPro / 100)) : Math.round(tier.pricePro)
      return { price, original: tier.discountPro ? Math.round(tier.pricePro) : null, isPro: true }
    }
    const price = v.discountParticulier ? Math.round(v.priceParticulier * (1 - v.discountParticulier / 100)) : Math.round(v.priceParticulier)
    return { price, original: v.discountParticulier ? Math.round(v.priceParticulier) : null, isPro: false }
  }

  const showDropdown = searchOpen && (searchLoading || hasSearched)

  const iconClass = isHomepage
    ? "text-white/80 hover:text-white transition-colors cursor-pointer"
    : "text-gray-600 hover:text-black transition-colors cursor-pointer"

  return (
    <>
      {showBanner && (
        <div className="hidden lg:flex fixed top-0 left-0 right-0 z-[60] h-8 items-center justify-center" style={{ backgroundColor: "#D3E5FE" }}>
          <p className="text-xs font-semibold text-[#3268B2] tracking-wide">
            Livraison gratuite dès {shippingThreshold} MAD
          </p>
        </div>
      )}
      <div className={`fixed left-0 right-0 z-50 hidden lg:flex flex-col ${showBanner ? "top-8" : "top-0"}`}>
        <motion.header
          animate={{
            backgroundColor: isHomepage
              ? isWhitePage ? "#103D67" : "rgba(0,0,0,0)"
              : "rgba(255,255,255,1)",
            borderBottom: isHomepage ? "none" : "1px solid #e5e7eb",
          }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <div
            className="w-[90%] mx-auto h-16 flex items-center"
            style={{ display: "grid", gridTemplateColumns: "25% 50% 25%" }}
          >
            <div className="flex items-start">
              <Link href="/">
                <Logo color={isHomepage ? "white" : "#103D67"} />
              </Link>
            </div>

            <div className="flex items-center justify-center" ref={searchContainerRef}>
              <AnimatePresence mode="wait">
                {searchOpen ? (
                  <motion.div
                    key="search"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className={`w-full flex items-center border-b pb-1 ${isHomepage ? "border-white/40" : "border-gray-300"}`}
                  >
                    <Search size={15} className={`shrink-0 mr-3 ${isHomepage ? "text-white/50" : "text-gray-400"}`} strokeWidth={1.8} />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Rechercher un produit..."
                      className={`flex-1 text-sm outline-none bg-transparent ${isHomepage ? "text-white placeholder-white/40" : "text-gray-800 placeholder-gray-400"}`}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && searchQuery.trim()) {
                          router.push(`/boutique?q=${encodeURIComponent(searchQuery.trim())}`)
                          closeSearch()
                        }
                      }}
                    />
                    <button onClick={closeSearch} className={`ml-3 cursor-pointer transition-colors ${isHomepage ? "text-white/50 hover:text-white" : "text-gray-400 hover:text-black"}`}>
                      <X size={15} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.nav
                    key="menu"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center justify-center gap-8"
                  >
                    {menuLinks.map((item) => {
                      if (item.label === "Catégories") {
                        return (
                          <div key="categories" onMouseEnter={handleCategoriesEnter} onMouseLeave={handleCategoriesLeave}>
                            <button className={`relative text-sm font-medium transition-colors cursor-pointer py-1 flex items-center gap-1 ${isHomepage ? "text-white/90 hover:text-white" : "text-gray-700 hover:text-black"}`}>
                              Catégories
                              <motion.svg
                                width="12" height="12" viewBox="0 0 12 12" fill="none"
                                animate={{ rotate: categoriesOpen ? 180 : 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                              </motion.svg>
                            </button>
                          </div>
                        )
                      }
                      const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href!)
                      return (
                        <Link
                          key={item.label}
                          href={item.href!}
                          className={`relative text-sm font-medium transition-colors py-1 group ${isHomepage ? "text-white/90 hover:text-white" : "text-gray-700 hover:text-black"}`}
                        >
                          {item.label}
                          <span className={`absolute bottom-0 left-0 h-px transition-all duration-300 ${isHomepage ? "bg-white" : "bg-black"} ${isActive ? "w-full" : "w-0 group-hover:w-full"}`} />
                        </Link>
                      )
                    })}
                  </motion.nav>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-end gap-5">
              {isPro && (
                <Link href="/mesdevis" className={iconClass} title="Mes devis">
                  <DevisIcon />
                </Link>
              )}

              <button onClick={() => setSearchOpen(true)} className={iconClass}>
                <Search size={18} strokeWidth={1.8} />
              </button>

              <div ref={userMenuRef} className="relative">
                <button onClick={handleUserClick} className={iconClass}>
                  {user ? (
                    <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${isHomepage ? "border-white/40 bg-white/10" : "border-gray-300 bg-gray-100"}`}>
                      <span className={`text-xs font-bold uppercase ${isHomepage ? "text-white" : "text-gray-700"}`}>
                        {user.profile?.firstName?.[0] ?? user.email[0]}
                      </span>
                    </div>
                  ) : (
                    <User size={18} strokeWidth={1.8} />
                  )}
                </button>
                <AnimatePresence>
                  {userMenuOpen && user && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full right-0 mt-2 w-56 bg-white shadow-xl overflow-hidden rounded-xl"
                    >
                      <div className="px-4 py-3.5 bg-[#103D67]/5 border-b border-gray-100">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Connecté</p>
                        <p className="text-sm font-bold text-[#103D67] truncate mt-0.5">{user.profile?.firstName ?? user.email}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email}</p>
                      </div>
                      <Link href="/compte" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-50">
                        <User size={14} className="text-gray-400" /> Mon compte
                      </Link>
                      <Link href="/compte/commandes" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-50">
                        <ShoppingCart size={14} className="text-gray-400" /> Mes commandes
                      </Link>
                      {isPro && (
                        <Link href="/mesdevis" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors border-b border-gray-50">
                          <FileText size={14} className="text-gray-400" /> Mes devis
                        </Link>
                      )}
                      <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors cursor-pointer">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16,17 21,12 16,7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                        Se déconnecter
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link href="/compte/favoris" className={iconClass}>
                <Heart size={18} strokeWidth={1.8} />
              </Link>

              <Link href="/panier" className={`${iconClass} relative`}>
                <ShoppingCart size={18} strokeWidth={1.8} />
                {count > 0 && (
                  <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-[#E8642A] text-white text-[9px] font-bold flex items-center justify-center">
                    {count > 99 ? "99" : count}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </motion.header>

        <AnimatePresence>
          {categoriesOpen && !searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              onMouseEnter={handleCategoriesEnter}
              onMouseLeave={handleCategoriesLeave}
              className="w-full backdrop-blur-md"
              style={{ backgroundColor: "#103D67cb" }}
            >
              <div className="w-[90%] mx-auto py-6 relative flex items-center gap-3">
                <button
                  onClick={() => carouselRef.current?.scrollBy({ left: -340, behavior: "smooth" })}
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
                </button>

                <div
                  ref={carouselRef}
                  className="flex gap-7 overflow-x-auto flex-1"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  {categories.map((cat) => (
                    <div key={cat.id} className="flex flex-col gap-2 flex-shrink-0" style={{ width: "108px" }}>
                      <Link
                        href={`/product-category/y=${cat.slug}`}
                        onClick={() => setCategoriesOpen(false)}
                        className="flex flex-col gap-2 group"
                      >
                        <div className="rounded-2xl overflow-hidden bg-white/10 flex-shrink-0" style={{ width: "108px", height: "108px" }}>
                          {cat.image && (
                            <img
                              src={`${IMG_BASE}${cat.image}`}
                              alt={cat.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            />
                          )}
                        </div>
                        <span className="text-sm font-semibold text-white group-hover:text-white/70 transition-colors leading-tight line-clamp-2">
                          {cat.name}
                        </span>
                      </Link>
                      {cat.children && cat.children.length > 0 && (
                        <div className="flex flex-col gap-1">
                          {cat.children.slice(0, 3).map((child) => (
                            <Link
                              key={child.id}
                              href={`/product-category/y=${child.slug}`}
                              onClick={() => setCategoriesOpen(false)}
                              className="text-xs text-white/50 hover:text-white/90 transition-colors truncate"
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => carouselRef.current?.scrollBy({ left: 340, behavior: "smooth" })}
                  className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 hidden lg:block"
            style={{ top: showBanner ? "96px" : "64px", backgroundColor: "rgba(0,0,0,0.5)" }}
            onClick={closeSearch}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="fixed z-50 hidden lg:block"
            style={{ top: showBanner ? "96px" : "64px", left: "27%", right: "27%", paddingTop: "8px" }}
          >
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
              {searchLoading ? (
                <div className="flex items-center justify-center py-10">
                  <div className="w-5 h-5 border-2 border-[#103D67] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : searchResults.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Search size={22} className="text-gray-300 mb-2" />
                  <p className="text-sm font-semibold text-gray-500">Aucun résultat</p>
                  <p className="text-xs text-gray-400 mt-0.5">Essayez un autre terme</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {searchResults.map((product) => {
                    const img = product.images.find(i => i.isPrimary) ?? product.images[0]
                    const pricing = getProductPrice(product)
                    return (
                      <Link
                        key={product.id}
                        href={`/boutique/${product.slug}`}
                        onClick={closeSearch}
                        className="flex items-center gap-4 px-5 py-3 hover:bg-gray-50 transition-colors"
                      >
                        <div className="w-11 h-11 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                          {img ? (
                            <img src={`${IMG_BASE}${img.url}`} alt={product.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-xs font-black text-gray-300 uppercase">{product.title[0]}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{product.title}</p>
                        </div>
                        {pricing && (
                          <div className="flex-shrink-0 text-right">
                            <p className="text-sm font-bold text-[#103D67]">{pricing.price} MAD</p>
                            {pricing.original && (
                              <p className="text-xs text-gray-400 line-through">{pricing.original} MAD</p>
                            )}
                            {pricing.isPro && (
                              <span className="text-[10px] font-bold text-[#E8642A] uppercase">Pro</span>
                            )}
                          </div>
                        )}
                      </Link>
                    )
                  })}
                  {searchResults.length >= 8 && (
                    <button
                      onClick={() => { router.push(`/boutique?q=${encodeURIComponent(searchQuery)}`); closeSearch() }}
                      className="w-full py-3 text-sm font-semibold text-[#103D67] hover:bg-gray-50 transition-colors text-center"
                    >
                      Voir tous les résultats →
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}