/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { placeOrderAction, getShippingFee, getCities, getUserAddresses, getShippingThreshold, CheckoutState } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

function getUnitPrice(item: any, isPro: boolean): number {
    if (isPro && item.pricingTiers?.length > 0) {
        const sorted = [...item.pricingTiers].sort((a: any, b: any) => a.minQty - b.minQty)
        let active = null
        for (const t of sorted) { if (item.qty >= t.minQty) active = t }
        const tier = active ?? sorted[0]
        return tier.discountPro ? tier.pricePro * (1 - tier.discountPro / 100) : tier.pricePro
    }
    return item.discountParticulier
        ? item.priceParticulier * (1 - item.discountParticulier / 100)
        : item.priceParticulier
}

function CityDropdown({ value, onChange, cities }: { value: string; onChange: (v: string) => void; cities: string[] }) {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState("")
    const [dropUp, setDropUp] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const btnRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
        document.addEventListener("mousedown", h)
        return () => document.removeEventListener("mousedown", h)
    }, [])

    const handleOpen = () => {
        if (!open && btnRef.current) {
            const rect = btnRef.current.getBoundingClientRect()
            setDropUp(window.innerHeight - rect.bottom < 280)
        }
        setOpen(o => !o); setSearch("")
    }

    const filtered = cities.filter(c => c.toLowerCase().includes(search.toLowerCase()))

    return (
        <div ref={ref} className="relative w-full">
            <button ref={btnRef} type="button" onClick={handleOpen}
                className={`w-full px-4 py-3 rounded-xl border text-sm text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${open ? "border-[#295DA9] bg-white ring-2 ring-[#295DA9]/20" : "border-gray-200 bg-[#F8F8F8]"} ${!value ? "text-gray-400" : "text-black"}`}>
                <span className="truncate">{value || "Sélectionner une ville"}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-gray-400 flex-shrink-0" style={{ transform: open ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.15s" }}>
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>
            {open && (
                <div className={`absolute left-0 right-0 z-[9999] bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden ${dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}>
                    <div className="p-2 border-b border-gray-100">
                        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..." autoFocus
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/20 focus:border-[#295DA9] transition-all" />
                    </div>
                    <div className="max-h-52 overflow-y-auto py-1">
                        {filtered.length === 0 ? (
                            <p className="px-4 py-3 text-sm text-gray-400">Aucune ville trouvée</p>
                        ) : filtered.map(c => (
                            <button key={c} type="button" onClick={() => { onChange(c); setOpen(false); setSearch("") }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors cursor-pointer ${value === c ? "text-[#295DA9] font-semibold bg-blue-50" : "text-gray-700 hover:bg-gray-50"}`}>
                                {c}
                                {value === c && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-[#295DA9]"><path d="M20 6L9 17l-5-5" /></svg>}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default function CheckoutPage() {
    const { items, clearCart, hydrated } = useCart()
    const { user, isPro, isLoading: authLoading } = useAuth()
    const profile = user?.profile as any

    const [state, action, pending] = useActionState<CheckoutState | null, FormData>(placeOrderAction, null)

    const [cities, setCities] = useState<string[]>([])
    const [addresses, setAddresses] = useState<any[]>([])
    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
    const [city, setCity] = useState("")
    const [shippingFee, setShippingFee] = useState(0)
    const [freeShipping, setFreeShipping] = useState(false)
    const [paymentMethod, setPaymentMethod] = useState<"COD" | "CMI">("COD")
    const [saveAddress, setSaveAddress] = useState(false)
    const [orderDone, setOrderDone] = useState(false)
    const [orderCode, setOrderCode] = useState("")
    const [addressStr, setAddressStr] = useState("")
    const [postalCode, setPostalCode] = useState("")
    const [promoInput, setPromoInput] = useState("")
    const [promoApplied, setPromoApplied] = useState<{ code: string; type: string; value: number } | null>(null)
    const [promoLoading, setPromoLoading] = useState(false)
    const [promoError, setPromoError] = useState<string | null>(null)
    const [btnError, setBtnError] = useState<string | null>(null)
    const btnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const purchaseDataRef = useRef<{ value: number; content_ids: string[] } | null>(null)

    const ic = "w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/20 focus:border-[#295DA9] transition-all"
    const lc = "block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide"

    const itemsSnapshot = items.map(i => {
        const finalPrice = getUnitPrice({ ...i, qty: i.qty }, isPro)
        return {
            variantId: i.variantId,
            productId: i.productId,
            title: i.title,
            variantLabel: i.variantLabel,
            variantTitle: i.variantLabel !== "Standard" ? `${i.title} — ${i.variantLabel}` : i.title,
            imageUrl: i.imageUrl,
            priceParticulier: i.priceParticulier,
            discountParticulier: i.discountParticulier,
            pricingTiers: i.pricingTiers,
            finalPrice,
            qty: i.qty,
            subtotalLine: finalPrice * i.qty,
        }
    })
    const subtotal = itemsSnapshot.reduce((s, i) => s + i.subtotalLine, 0)
    const promoDiscount = promoApplied
        ? promoApplied.type === "PERCENTAGE"
            ? subtotal * (promoApplied.value / 100)
            : promoApplied.value
        : 0

    useEffect(() => {
        getCities().then(setCities).catch(() => { })
        if (user) getUserAddresses().then(setAddresses).catch(() => { })
    }, [user])
    useEffect(() => {
        if (profile) {
            setAddressStr(profile.deliveryAddress ?? "")
            setCity(profile.deliveryCity ?? "")
            setPostalCode(profile.deliveryPostalCode ?? "")
        }
    }, [profile])
    useEffect(() => {
        if (selectedAddressId !== null) {
            const addr = addresses.find(a => a.id === selectedAddressId)
            if (addr) {
                setAddressStr(addr.address)
                setCity(addr.city)
                setPostalCode(addr.postalCode)
            }
        }
    }, [selectedAddressId])
    useEffect(() => {
        getShippingThreshold().then(threshold => {
            setFreeShipping(subtotal >= threshold)
        })
    }, [subtotal])

    useEffect(() => {
        if (!city || freeShipping) { setShippingFee(0); return }
        getShippingFee(city).then(fee => setShippingFee(fee))
    }, [city, freeShipping])
    useEffect(() => {
        if (!state) return
        if (state.success && state.orderCode) {
            setOrderCode(state.orderCode)
            setOrderDone(true)
            purchaseDataRef.current = {
                value: Math.round((subtotal - promoDiscount + shippingFee) * 1.2),
                content_ids: itemsSnapshot.map(i => String(i.variantId)),
            }
            clearCart()
        }
        if (!state.success && state.error) {
            setBtnError(state.error)
            if (btnTimerRef.current) clearTimeout(btnTimerRef.current)
            btnTimerRef.current = setTimeout(() => setBtnError(null), 5000)
        }
    }, [state?.ts])
    useEffect(() => {
        if (!orderDone || !purchaseDataRef.current) return
        if (typeof window === "undefined" || !(window as any).fbq) return
            ; (window as any).fbq("track", "Purchase", {
                value: purchaseDataRef.current.value,
                currency: "MAD",
                content_type: "product",
                content_ids: purchaseDataRef.current.content_ids,
            })
    }, [orderDone])

    const handleApplyPromo = async () => {
        if (!promoInput.trim()) return
        setPromoLoading(true)
        setPromoError(null)
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/promo-codes/validate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: promoInput.trim().toUpperCase() }),
            })
            const data = await res.json()
            if (!res.ok) {
                setPromoInput("")
                setPromoError("invalid")
                setPromoLoading(false)
                return
            }
            setPromoApplied({ code: promoInput.trim().toUpperCase(), type: data.type, value: data.value })
            setPromoError(null)
        } catch {
            setPromoInput("")
            setPromoError("invalid")
        }
        setPromoLoading(false)
    }


    if (!hydrated || authLoading) {
        return (
            <div className="min-h-screen bg-[#f9f9fb] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-[#295DA9] border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (items.length === 0 && !orderDone) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-5 px-4">
                <p className="text-lg font-bold text-black">Votre panier est vide</p>
                <Link href="/boutique" className="px-8 py-3 rounded-full text-sm font-bold text-white" style={{ backgroundColor: "#295DA9" }}>
                    Voir la boutique
                </Link>
            </div>
        )
    }

    if (orderDone) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-6 px-4 py-12">
                <div className="w-24 h-24   flex items-center justify-center">
                    {/* SVG placeholder — replace paths yourself */}
                    <svg width="87" height="67" viewBox="0 0 87 67" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M83.3956 39.8952C82.3898 39.1206 81.2186 38.5889 79.9733 38.3418C78.728 38.0946 77.4425 38.1387 76.2171 38.4706L74.6309 38.8377C82.6172 31.4132 86.6562 24.0548 86.6562 16.891C86.6562 7.57908 79.1693 0.000328234 69.9639 0.000328234C67.3678 -0.0159424 64.8036 0.572898 62.4747 1.72015C60.1457 2.8674 58.1162 4.54151 56.5469 6.6097C54.9776 4.54151 52.948 2.8674 50.6191 1.72015C48.2902 0.572898 45.726 -0.0159424 43.1298 0.000328234C33.9245 0.000328234 26.4375 7.57908 26.4375 16.891C26.4375 21.0695 27.7704 25.149 30.583 29.5075C28.2775 29.8631 26.1465 30.9479 24.5024 32.6029L15.98 41.1253H5.14062C3.77725 41.1253 2.46971 41.6669 1.50565 42.631C0.5416 43.595 0 44.9026 0 46.266V60.9535C0 62.3168 0.5416 63.6244 1.50565 64.5884C2.46971 65.5525 3.77725 66.0941 5.14062 66.0941H43.3281C43.5089 66.0941 43.6889 66.0719 43.8642 66.028L67.3642 60.153C67.4755 60.1236 67.5847 60.0868 67.691 60.0428L81.9452 53.9769L82.0664 53.9218C83.3267 53.2924 84.4061 52.3525 85.2028 51.1907C85.9995 50.0289 86.4873 48.6834 86.6202 47.281C86.7532 45.8785 86.527 44.4653 85.9628 43.1745C85.3987 41.8836 84.5152 40.7576 83.3956 39.9026V39.8952ZM43.1298 4.40658C45.5528 4.37425 47.9303 5.0656 49.958 6.39216C51.9858 7.71873 53.5717 9.62016 54.5127 11.8531C54.6786 12.2572 54.961 12.6028 55.3239 12.8461C55.6867 13.0893 56.1137 13.2192 56.5505 13.2192C56.9874 13.2192 57.4144 13.0893 57.7772 12.8461C58.1401 12.6028 58.4225 12.2572 58.5884 11.8531C59.5294 9.62016 61.1153 7.71873 63.1431 6.39216C65.1708 5.0656 67.5483 4.37425 69.9713 4.40658C76.6247 4.40658 82.25 10.1237 82.25 16.891C82.25 24.3228 76.3089 32.68 65.0656 41.0335L59.6055 42.2893C60.1501 40.8446 60.3361 39.2893 60.1476 37.7569C59.9592 36.2244 59.4019 34.7606 58.5235 33.4908C57.6451 32.2211 56.4718 31.1833 55.1043 30.4665C53.7368 29.7497 52.2159 29.3753 50.6719 29.3753H35.8632C32.4447 24.8479 30.8438 20.8603 30.8438 16.891C30.8438 10.1237 36.4691 4.40658 43.1298 4.40658ZM4.40625 60.9535V46.266C4.40625 46.0712 4.48362 45.8844 4.62134 45.7467C4.75907 45.6089 4.94586 45.5316 5.14062 45.5316H14.6875V61.6878H5.14062C4.94586 61.6878 4.75907 61.6105 4.62134 61.4727C4.48362 61.335 4.40625 61.1482 4.40625 60.9535ZM80.1497 49.9378L66.1231 55.912L43.0564 61.6878H19.0938V44.2428L27.6162 35.7167C28.2286 35.101 28.9571 34.613 29.7594 34.2808C30.5618 33.9486 31.4221 33.779 32.2905 33.7816H50.6719C52.0353 33.7816 53.3428 34.3232 54.3068 35.2872C55.2709 36.2513 55.8125 37.5588 55.8125 38.9222C55.8125 40.2856 55.2709 41.5931 54.3068 42.5572C53.3428 43.5212 52.0353 44.0628 50.6719 44.0628H40.3906C39.8063 44.0628 39.2459 44.2949 38.8328 44.7081C38.4196 45.1213 38.1875 45.6816 38.1875 46.266C38.1875 46.8503 38.4196 47.4106 38.8328 47.8238C39.2459 48.237 39.8063 48.4691 40.3906 48.4691H52.1406C52.3062 48.4693 52.4712 48.4508 52.6327 48.414L77.2342 42.7556L77.3223 42.7336C78.2483 42.4812 79.2349 42.5797 80.0926 43.0104C80.9503 43.441 81.6186 44.1734 81.9692 45.0668C82.3199 45.9602 82.328 46.9517 81.9922 47.8507C81.6563 48.7498 81.0002 49.4931 80.1497 49.9378Z" fill="#4487E2" />
                    </svg>

                </div>
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-black mb-2">Merci ! Commande confirmée</h1>
                    <p className="text-sm text-gray-400">Votre commande <span className="font-bold text-black">{orderCode}</span> a été enregistrée.</p>
                    <p className="text-sm text-gray-400 mt-1">Vous serez contacté prochainement pour la livraison.</p>
                </div>
                <div className="flex gap-3 flex-wrap justify-center">
                    <Link href="/boutique" className="px-6 py-2.5 rounded-full text-sm font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors">
                        Continuer mes achats
                    </Link>
                    {user && (
                        <Link href="/compte/commandes" className="px-6 py-2.5 rounded-full text-sm font-bold text-white" style={{ backgroundColor: "#295DA9" }}>
                            Mes commandes
                        </Link>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#f9f9fb]">
            <div className="w-[90%] mx-auto pt-24 pb-16">
                <div className="mb-8">
                    <Link href="/panier" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-black transition-colors">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            <path d="M19 12H5M12 5l-7 7 7 7" />
                        </svg>
                        Retour au panier
                    </Link>
                    <h1 className="text-2xl font-bold text-black mt-3">Finaliser la commande</h1>
                </div>

                <form action={action}>
                    <input type="hidden" name="items" value={JSON.stringify(itemsSnapshot)} />
                    <input type="hidden" name="paymentMethod" value={paymentMethod} />
                    <input type="hidden" name="deliveryCity" value={city} />
                    <input type="hidden" name="saveAddress" value={String(saveAddress)} />
                    <input type="hidden" name="promoCode" value={promoApplied?.code ?? ""} />
                    <input type="hidden" name="promoType" value={promoApplied?.type ?? ""} />
                    <input type="hidden" name="promoValue" value={promoApplied?.value ?? ""} />                    <input type="hidden" name="paymentMethod" value={paymentMethod} />
                    <input type="hidden" name="deliveryCity" value={city} />
                    <input type="hidden" name="saveAddress" value={String(saveAddress)} />

                    <div className="flex flex-col lg:flex-row gap-6 items-start">

                        {/* Left — forms */}
                        <div className="flex-1 space-y-5">

                            {/* Contact */}
                            <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
                                <h2 className="text-base font-bold text-black mb-5">Informations de contact</h2>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className={lc}>Prénom</label>
                                            <input name="firstName" type="text" required defaultValue={profile?.firstName ?? ""} className={ic} placeholder="Jean" />
                                        </div>
                                        <div>
                                            <label className={lc}>Nom</label>
                                            <input name="lastName" type="text" required defaultValue={profile?.lastName ?? ""} className={ic} placeholder="Dupont" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className={lc}>Téléphone</label>
                                            <input name="phone" type="tel" required defaultValue={profile?.phone ?? ""} onChange={e => { e.target.value = e.target.value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "") }} className={ic} placeholder="+212 6XX XXX XXX" />
                                        </div>
                                        <div>
                                            <label className={lc}>Email</label>
                                            <input name="email" type="email" required defaultValue={user?.email ?? ""} className={ic} placeholder="vous@exemple.com" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Delivery */}
                            <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
                                <h2 className="text-base font-bold text-black mb-5">Adresse de livraison</h2>

                                {/* Saved addresses */}
                                {addresses.length > 0 && (
                                    <div className="mb-4 space-y-2">
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Mes adresses</p>
                                        {addresses.map(addr => (
                                            <button key={addr.id} type="button" onClick={() => setSelectedAddressId(addr.id === selectedAddressId ? null : addr.id)}
                                                className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${selectedAddressId === addr.id ? "border-[#295DA9] bg-[#295DA9]/3" : "border-gray-100 hover:border-gray-200"}`}>
                                                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${selectedAddressId === addr.id ? "border-[#295DA9] bg-[#295DA9]" : "border-gray-300"}`}>
                                                    {selectedAddressId === addr.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-black">{addr.label}</p>
                                                    <p className="text-xs text-gray-500 mt-0.5">{addr.address}, {addr.city} {addr.postalCode}</p>
                                                </div>
                                            </button>
                                        ))}
                                        <button type="button" onClick={() => setSelectedAddressId(null)}
                                            className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${selectedAddressId === null ? "border-[#295DA9] bg-[#295DA9]/3" : "border-gray-100 hover:border-gray-200"}`}>
                                            <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${selectedAddressId === null ? "border-[#295DA9] bg-[#295DA9]" : "border-gray-300"}`}>
                                                {selectedAddressId === null && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                            </div>
                                            <p className="text-sm font-semibold text-black">Nouvelle adresse</p>
                                        </button>
                                    </div>
                                )}

                                {/* Always render hidden fields so form always has values */}
                                <input type="hidden" name="deliveryAddress" value={addressStr} />
                                <input type="hidden" name="deliveryPostalCode" value={postalCode} />

                                <AnimatePresence>
                                    {(selectedAddressId === null || addresses.length === 0) && (
                                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-visible space-y-3">
                                            <div>
                                                <label className={lc}>Adresse</label>
                                                <input type="text" required value={addressStr} onChange={e => setAddressStr(e.target.value)} className={ic} placeholder="Rue, numéro, quartier..." />
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className={lc}>Ville</label>
                                                    <CityDropdown value={city} onChange={setCity} cities={cities} />
                                                </div>
                                                <div>
                                                    <label className={lc}>Code postal</label>
                                                    <input type="text" required value={postalCode} onChange={e => setPostalCode(e.target.value.replace(/\D/g, ""))} className={ic} placeholder="10000" />
                                                </div>
                                            </div>
                                            {user && (
                                                <button type="button" onClick={() => setSaveAddress(s => !s)} className="flex items-center gap-2 cursor-pointer">
                                                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${saveAddress ? "bg-[#295DA9] border-[#295DA9]" : "border-gray-300"}`}>
                                                        {saveAddress && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                                                    </div>
                                                    <span className="text-xs text-gray-600">Sauvegarder cette adresse</span>
                                                </button>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Payment */}
                            <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6">
                                <h2 className="text-base font-bold text-black mb-5">Méthode de paiement</h2>
                                <div className="space-y-2.5">
                                    <button type="button" onClick={() => setPaymentMethod("COD")}
                                        className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer ${paymentMethod === "COD" ? "border-[#295DA9] bg-[#295DA9]/3" : "border-gray-100 hover:border-gray-200"}`}>
                                        <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${paymentMethod === "COD" ? "border-[#295DA9] bg-[#295DA9]" : "border-gray-300"}`}>
                                            {paymentMethod === "COD" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-bold text-black">Paiement à la livraison</p>
                                            <p className="text-xs text-gray-400 mt-0.5">Payez en espèces à la réception de votre commande</p>
                                        </div>
                                    </button>
                                    <button type="button" disabled
                                        className="w-full flex items-center gap-4 p-4 rounded-xl border border-gray-100 opacity-40 cursor-not-allowed">
                                        <div className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0" />
                                        <div className="text-left">
                                            <p className="text-sm font-bold text-black flex items-center gap-2">
                                                Paiement par carte (CMI)
                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-400">Bientôt disponible</span>
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5">Paiement sécurisé par carte bancaire</p>
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right — summary */}
                        <div className="w-full lg:w-80 flex-shrink-0 lg:sticky lg:top-24 space-y-4">
                            <div className="bg-white rounded-2xl border border-gray-100 p-5">
                                <p className="text-base font-bold text-black mb-4">Récapitulatif</p>
                                <div className="space-y-2 mb-4">
                                    {itemsSnapshot.map(i => (
                                        <div key={i.variantId} className="flex gap-3 items-center">
                                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                                                {i.imageUrl ? (
                                                    <img src={`${IMG_BASE}${i.imageUrl}`} alt={i.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full bg-gray-100" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-semibold text-black truncate">{i.title}</p>
                                                {i.variantLabel !== "Standard" && <p className="text-[10px] text-gray-400">{i.variantLabel}</p>}
                                                <p className="text-[10px] text-gray-400">× {i.qty}</p>
                                            </div>
                                            <p className="text-xs font-bold text-black flex-shrink-0">{Math.round(i.subtotalLine)} MAD</p>
                                        </div>
                                    ))}
                                </div>


                                <div className="border-t border-gray-100 pt-3 space-y-2">
                                    <div className="flex justify-between text-xs text-gray-500">
                                        <span>Sous-total HT</span>
                                        <span className="font-semibold">{Math.round(subtotal)} MAD</span>
                                    </div>
                                    {promoDiscount > 0 && (
                                        <div className="flex justify-between text-xs text-emerald-600">
                                            <span>Remise ({promoApplied?.code})</span>
                                            <span className="font-semibold">-{Math.round(promoDiscount)} MAD</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-xs text-gray-500">
                                        <span>TVA (20%)</span>
                                        <span className="font-semibold">{Math.round((subtotal - promoDiscount) * 0.2)} MAD</span>
                                    </div>
                                    <div className="flex justify-between text-xs text-gray-500">
                                        <span>Livraison</span>
                                        <span className={`font-semibold ${freeShipping ? "text-emerald-600" : ""}`}>
                                            {freeShipping ? "Gratuite " : city ? `${shippingFee} MAD` : "—"}
                                        </span>
                                    </div>
                                    <div className="flex justify-between pt-2 border-t border-gray-100">
                                        <span className="text-sm font-bold text-black">Total TTC</span>
                                        <span className="text-lg font-bold text-black">{Math.round((subtotal - promoDiscount + shippingFee) * 1.2)} MAD</span>
                                    </div>
                                </div>

                            </div>

                            {/* Promo code */}
                            {/* Promo code */}
                            <div className="">
                                {promoApplied ? (
                                    <div className="flex items-center justify-between p-3 rounded-full bg-emerald-50 border border-emerald-100">
                                        <div>
                                            <p className="text-sm font-bold text-emerald-700">{promoApplied.code}</p>
                                            <p className="text-xs text-emerald-600 mt-0.5">
                                                {promoApplied.type === "PERCENTAGE" ? `-${promoApplied.value}%` : `-${promoApplied.value} MAD`} appliqué
                                            </p>
                                        </div>
                                        <button type="button" onClick={() => { setPromoApplied(null); setPromoInput("") }} className="text-xs text-red-400 hover:text-red-600 font-semibold cursor-pointer transition-colors">
                                            Retirer
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={promoInput}
                                            onChange={e => { setPromoInput(e.target.value.toUpperCase()); setPromoError(null) }}
                                            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleApplyPromo() } }}
                                            placeholder="Code promo"
                                            className={`w-[60%] bg-white px-4 py-3 rounded-full border text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/20 focus:border-[#295DA9] transition-all ${promoError ? "border-red-400 bg-red-50" : "border-gray-200 bg-[#F8F8F8]"}`}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleApplyPromo}
                                            disabled={promoLoading || !promoInput.trim()}
                                            className="w-[40%] py-3 rounded-full bg-[#295DA9] text-white text-sm font-bold disabled:opacity-40 cursor-pointer hover:opacity-90 transition-opacity"
                                        >
                                            {promoLoading ? "..." : "Appliquer"}
                                        </button>
                                    </div>
                                )}
                            </div>

                            <motion.button
                                type="submit"
                                disabled={pending || !city || !!btnError}
                                whileTap={!pending && !btnError ? { scale: 0.98 } : {}}
                                animate={{ backgroundColor: btnError ? "#dc2626" : "#295DA9" }}
                                transition={{ duration: 0.2 }}
                                className="w-full py-3.5 rounded-full text-white text-sm font-bold disabled:opacity-80 cursor-pointer overflow-hidden"
                            >
                                <AnimatePresence mode="wait">
                                    <motion.span
                                        key={btnError ? "err" : pending ? "load" : "idle"}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.15 }}
                                        className="flex items-center justify-center gap-2"
                                    >
                                        {btnError ? (
                                            btnError
                                        ) : pending ? (
                                            <>
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" className="animate-spin">
                                                    <path d="M21 12a9 9 0 11-6.219-8.56" />
                                                </svg>
                                                Traitement...
                                            </>
                                        ) : "Confirmer la commande"}
                                    </motion.span>
                                </AnimatePresence>
                            </motion.button>
                            {!city && !freeShipping && <p className="text-xs text-center text-gray-400">Sélectionnez une ville pour voir les frais de livraison</p>}
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}