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
import { trackPixelEvent } from "@/lib/pixel"
import OrderSuccess from "./OrderSuccess"

const PAY_LOGOS = [
    { src: "/logo_cmi.png", alt: "CMI" },
    { src: "/tn_verified_by_visa.png", alt: "Verified by Visa" },
    { src: "/secure_code_logo.png", alt: "MasterCard SecureCode" },
    { src: "/AMEX.png", alt: "American Express" },
    { src: "/unionpay.png", alt: "UnionPay" },
    { src: "/MarocPay.png", alt: "MarocPay" },
]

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
                className={`w-full px-4 py-3 rounded-xl border text-sm text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${open ? "border-black bg-white ring-1 ring-black" : "border-gray-200 bg-[#F8F8F8]"} ${!value ? "text-gray-400" : "text-black"}`}>
                <span className="truncate">{value || "Sélectionner une ville"}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="text-gray-400 flex-shrink-0" style={{ transform: open ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.15s" }}>
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>
            {open && (
                <div className={`absolute left-0 right-0 z-[9999] bg-white border border-black rounded-xl shadow-xl overflow-hidden ${dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}>
                    <div className="p-2 border-b border-gray-100">
                        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..." autoFocus
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none transition-all" />
                    </div>
                    <div className="max-h-52 overflow-y-auto py-1">
                        {filtered.length === 0 ? (
                            <p className="px-4 py-3 text-sm text-gray-400">Aucune ville trouvée</p>
                        ) : filtered.map(c => (
                            <button key={c} type="button" onClick={() => { onChange(c); setOpen(false); setSearch("") }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors cursor-pointer ${value === c ? "text-black font-bold bg-gray-50" : "text-gray-700 hover:bg-gray-50"}`}>
                                {c}
                                {value === c && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>}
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
    const [redirecting, setRedirecting] = useState(false)
    const [termsAccepted, setTermsAccepted] = useState(false)
    const [testQs, setTestQs] = useState("")

    useEffect(() => { setTestQs(window.location.search) }, [])
    const [orderCode, setOrderCode] = useState("")
    const [addressStr, setAddressStr] = useState("")
    const [postalCode, setPostalCode] = useState("")
    const [promoInput, setPromoInput] = useState("")
    const [promoApplied, setPromoApplied] = useState<{ code: string; type: string; value: number } | null>(null)
    const [promoLoading, setPromoLoading] = useState(false)
    const [promoError, setPromoError] = useState<string | null>(null)
    const [btnError, setBtnError] = useState<string | null>(null)
    const btnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const purchaseDataRef = useRef<{ value: number; content_ids: string[]; orderCode: string } | null>(null)
    const titleDivRef = useRef<HTMLDivElement>(null)
    const [titleDivHeight, setTitleDivHeight] = useState<string>("auto")

    useEffect(() => {
        if (!titleDivRef.current) return
        const observer = new ResizeObserver(() => {
            if (titleDivRef.current) setTitleDivHeight(titleDivRef.current.offsetHeight + "px")
        })
        observer.observe(titleDivRef.current)
        return () => observer.disconnect()
    }, [])

    const ic = "w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
    const lc = "block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide"

    const itemsSnapshot = items.map(i => {
        const finalPrice = getUnitPrice({ ...i, qty: i.qty }, isPro)
        return {
            variantId: i.variantId, productId: i.productId, title: i.title, variantLabel: i.variantLabel,
            variantTitle: i.variantLabel !== "Standard" ? `${i.title} — ${i.variantLabel}` : i.title,
            imageUrl: i.imageUrl, priceParticulier: i.priceParticulier, discountParticulier: i.discountParticulier,
            pricingTiers: i.pricingTiers, finalPrice, qty: i.qty, subtotalLine: finalPrice * i.qty,
        }
    })

    const subtotal = itemsSnapshot.reduce((s, i) => s + i.subtotalLine, 0)
    const promoDiscount = promoApplied
        ? promoApplied.type === "PERCENTAGE" ? subtotal * (promoApplied.value / 100) : promoApplied.value
        : 0

    useEffect(() => {
        getCities().then(setCities).catch(() => { })
        if (user) {
            getUserAddresses().then(addrs => {
                setAddresses(addrs)
                const primary = addrs.find((a: any) => a.isPrimary) ?? addrs[0] ?? null
                if (primary) {
                    setSelectedAddressId(primary.id)
                    setAddressStr(primary.address)
                    setCity(primary.city)
                    setPostalCode(primary.postalCode)
                }
            }).catch(() => { })
        }
    }, [user])

    useEffect(() => {
        if (profile && addresses.length === 0) {
            setAddressStr(profile.deliveryAddress ?? "")
            setCity(profile.deliveryCity ?? "")
            setPostalCode(profile.deliveryPostalCode ?? "")
        }
    }, [profile])

    useEffect(() => {
        if (selectedAddressId !== null) {
            const addr = addresses.find(a => a.id === selectedAddressId)
            if (addr) { setAddressStr(addr.address); setCity(addr.city); setPostalCode(addr.postalCode) }
        } else {
            setAddressStr(profile?.deliveryAddress ?? "")
            setCity(profile?.deliveryCity ?? "")
            setPostalCode(profile?.deliveryPostalCode ?? "")
        }
    }, [selectedAddressId])

    useEffect(() => {
        getShippingThreshold().then(threshold => { setFreeShipping(subtotal >= threshold) })
    }, [subtotal])

    useEffect(() => {
            if (!city || freeShipping) {
                setShippingFee(0)
                return
            }

            let isMounted = true
            getShippingFee(city).then(fee => {
                if (isMounted) {
                    setShippingFee(freeShipping ? 0 : fee)
                }
            })

            return () => {
                isMounted = false
            }
    }, [city, freeShipping])
    
    useEffect(() => {
        if (!state) return
        if (state.success && state.cmi) {
            setRedirecting(true)
            const form = document.createElement("form")
            form.method = "post"
            form.action = state.cmi.action
            form.style.display = "none"
            for (const [name, value] of Object.entries(state.cmi.fields)) {
                const input = document.createElement("input")
                input.type = "hidden"
                input.name = name
                input.value = value
                form.appendChild(input)
            }
            document.body.appendChild(form)
            form.submit()
            return
        }
        if (state.success && state.orderCode) {
            setOrderCode(state.orderCode); setOrderDone(true)
            purchaseDataRef.current = { 
                value: Math.round(Math.max(0, subtotal - promoDiscount) * 1.2) + shippingFee, 
                content_ids: itemsSnapshot.map(i => String(i.variantId)), 
                orderCode: state.orderCode 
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
            trackPixelEvent(
                "Purchase", 
                {
                    value: purchaseDataRef.current.value,
                    currency: "MAD",
                    content_type: "product",
                    content_ids: purchaseDataRef.current.content_ids,
                },
                undefined,
                purchaseDataRef.current.orderCode 
            )
    }, [orderDone])

    const handleApplyPromo = async () => {
        if (!promoInput.trim()) return
        setPromoLoading(true); setPromoError(null)
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/promo-codes/validate`, {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: promoInput.trim().toUpperCase() }),
            })
            const data = await res.json()
            if (!res.ok) { setPromoInput(""); setPromoError("invalid"); setPromoLoading(false); return }
            setPromoApplied({ code: promoInput.trim().toUpperCase(), type: data.type, value: data.value }); setPromoError(null)
        } catch { setPromoInput(""); setPromoError("invalid") }
        setPromoLoading(false)
    }

    if (!hydrated || authLoading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    if (items.length === 0 && !orderDone) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center  px-4">
                <div className="w-20 h-20 rounded-2xl  flex items-center justify-center">
                    <svg height="50" viewBox="0 0 20 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M11.097 22.1933C11.5112 22.1933 11.847 21.8575 11.847 21.4433C11.847 21.0291 11.5112 20.6933 11.097 20.6933V21.4433V22.1933ZM1.81056 20.3827L2.34089 19.8524H2.34089L1.81056 20.3827ZM16.5552 12.131C16.5552 12.5452 16.8909 12.881 17.3052 12.881C17.7194 12.881 18.0552 12.5452 18.0552 12.131H17.3052H16.5552ZM12.4162 8.51023C12.4162 8.92444 12.752 9.26023 13.1662 9.26023C13.5804 9.26023 13.9162 8.92444 13.9162 8.51023H13.1662H12.4162ZM4.1386 8.51023C4.1386 8.92444 4.47438 9.26023 4.8886 9.26023C5.30281 9.26023 5.6386 8.92444 5.6386 8.51023H4.8886H4.1386ZM13.2197 19.6817C12.9268 19.9746 12.9268 20.4495 13.2197 20.7424C13.5126 21.0353 13.9874 21.0353 14.2803 20.7424L13.75 20.212L13.2197 19.6817ZM18.7424 16.2804C19.0352 15.9875 19.0352 15.5126 18.7424 15.2197C18.4495 14.9268 17.9746 14.9268 17.6817 15.2197L18.212 15.75L18.7424 16.2804ZM14.341 15.2197C14.0481 14.9268 13.5732 14.9268 13.2803 15.2197C12.9874 15.5126 12.9874 15.9874 13.2803 16.2803L13.8107 15.75L14.341 15.2197ZM17.7424 20.7424C18.0352 21.0352 18.5101 21.0352 18.803 20.7424C19.0959 20.4495 19.0959 19.9746 18.803 19.6817L18.2727 20.212L17.7424 20.7424ZM11.097 21.4433V20.6933H7.99288V21.4433V22.1933H11.097V21.4433ZM7.99288 21.4433V20.6933C6.26443 20.6933 5.04353 20.6917 4.11892 20.5674C3.21586 20.446 2.70858 20.2201 2.34089 19.8524L1.81056 20.3827L1.28023 20.9131C1.97311 21.606 2.84974 21.9103 3.91908 22.0541C4.96685 22.1949 6.30683 22.1933 7.99288 22.1933V21.4433ZM1.81056 20.3827L2.34089 19.8524C1.97321 19.4847 1.74728 18.9774 1.62588 18.0744C1.50159 17.1498 1.5 15.9289 1.5 14.2004H0.75H0C0 15.8865 -0.00159234 17.2265 0.139257 18.2742C0.283003 19.3436 0.587356 20.2202 1.28023 20.9131L1.81056 20.3827ZM0.75 14.2004H1.5V10.0616H0.75H0V14.2004H0.75ZM0.75 10.0616H1.5C1.5 9.0647 1.50159 8.39276 1.5691 7.89099C1.63368 7.41094 1.74596 7.20021 1.88666 7.05951L1.35633 6.52918L0.826002 5.99885C0.360369 6.46449 0.169491 7.04426 0.0824874 7.691C-0.0015949 8.31602 0 9.10714 0 10.0616H0.75ZM1.35633 6.52918L1.88666 7.05951C2.02736 6.91881 2.23809 6.80653 2.71814 6.74195C3.2199 6.67445 3.89185 6.67285 4.88879 6.67285V5.92285V5.17285C3.93429 5.17285 3.14317 5.17126 2.51815 5.25534C1.87141 5.34234 1.29164 5.53322 0.826002 5.99885L1.35633 6.52918ZM4.88879 5.92285V6.67285H13.1664V5.92285V5.17285H4.88879V5.92285ZM13.1664 5.92285V6.67285C14.1633 6.67285 14.8352 6.67445 15.337 6.74195C15.8171 6.80653 16.0278 6.91881 16.1685 7.05951L16.6988 6.52918L17.2292 5.99885C16.7635 5.53322 16.1837 5.34234 15.537 5.25534C14.912 5.17126 14.1209 5.17285 13.1664 5.17285V5.92285ZM16.6988 6.52918L16.1685 7.05951C16.3092 7.20021 16.4215 7.41094 16.4861 7.89099C16.5536 8.39276 16.5552 9.0647 16.5552 10.0616H17.3052H18.0552C18.0552 9.10714 18.0567 8.31602 17.9727 7.691C17.8857 7.04426 17.6948 6.46449 17.2292 5.99885L16.6988 6.52918ZM17.3052 10.0616H16.5552V12.131H17.3052H18.0552V10.0616H17.3052ZM13.1662 8.51023H13.9162C13.9162 6.40543 13.431 4.34409 12.6197 2.78403C11.8336 1.2725 10.6053 0 9.02739 0V0.75V1.5C9.73611 1.5 10.5772 2.10755 11.2889 3.47609C11.9753 4.79612 12.4162 6.61489 12.4162 8.51023H13.1662ZM9.02739 0.75V0C7.44943 0 6.22112 1.2725 5.43508 2.78403C4.62381 4.34409 4.1386 6.40543 4.1386 8.51023H4.8886H5.6386C5.6386 6.61489 6.07944 4.79612 6.76589 3.47609C7.47757 2.10755 8.31867 1.5 9.02739 1.5V0.75ZM13.75 20.212L14.2803 20.7424L16.5417 18.481L16.0114 17.9507L15.481 17.4204L13.2197 19.6817L13.75 20.212ZM16.0114 17.9507L16.5417 18.481L18.7424 16.2804L18.212 15.75L17.6817 15.2197L15.481 17.4204L16.0114 17.9507ZM13.8107 15.75L13.2803 16.2803L15.481 18.481L16.0114 17.9507L16.5417 17.4204L14.341 15.2197L13.8107 15.75ZM16.0114 17.9507L15.481 18.481L17.7424 20.7424L18.2727 20.212L18.803 19.6817L16.5417 17.4204L16.0114 17.9507Z" fill="#295DA9" />
                    </svg>

                </div>
                <p className="text-lg font-bold text-black">Votre panier est vide</p>
                <p className="text-sm text-gray-400 ">Explorez notre boutique pour trouver des produits</p>
                <Link href="/boutique" className="px-8 py-3 mt-5 rounded-full text-sm font-bold text-white" style={{ backgroundColor: "#295DA9" }}>Voir la boutique</Link>
            </div>
        )
    }

    if (orderDone) {
        return <OrderSuccess orderCode={orderCode} isLoggedIn={!!user} />
    }

    return (
        <div className="min-h-screen bg-white">
            <div className="w-[90%] mx-auto pt-28 pb-16">
                <form action={action}>
                    <input type="hidden" name="items" value={JSON.stringify(itemsSnapshot)} />
                    <input type="hidden" name="paymentMethod" value={paymentMethod} />
                    <input type="hidden" name="deliveryCity" value={city} />
                    <input type="hidden" name="saveAddress" value={String(saveAddress)} />
                    <input type="hidden" name="promoCode" value={promoApplied?.code ?? ""} />
                    <input type="hidden" name="promoType" value={promoApplied?.type ?? ""} />
                    <input type="hidden" name="promoValue" value={promoApplied?.value ?? ""} />
                    <input type="hidden" name="deliveryAddress" value={addressStr} />
                    <input type="hidden" name="deliveryPostalCode" value={postalCode} />
                    <input type="hidden" name="cmiTest" value={testQs} />
                    <input type="hidden" name="termsAccepted" value={String(termsAccepted)} />

                    <div className="flex flex-col lg:flex-row gap-[2%] items-start">

                        <div className="w-full lg:w-[70%] flex flex-col">

                            <div className="pb-6 border-b border-black" ref={titleDivRef}>
                                <div className="flex items-center gap-3 mb-2">
                                    <h1 className="text-4xl font-headline font-bold text-black tracking-tight">Commande</h1>
                                    <span className="text-xs font-bold px-2.5 py-1 rounded-full self-center" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>
                                        {items.length} article{items.length > 1 ? "s" : ""}
                                    </span>
                                </div>
                                {!user && (
                                    <p className="text-sm text-gray-400 mt-1">
                                        Êtes-vous déjà client ?{"        "}
                                        <Link href="/connexion" className="font-semibold ml-4 text-black hover:underline transition-all">
                                            Se connecter
                                        </Link>
                                    </p>
                                )}
                            </div>

                            <div className="py-6 border-b border-black">
                                <h2 className="text-xl font-headline font-bold text-black mb-5">Informations de contact</h2>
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

                            <div className="py-6 border-b border-black">
                                <h2 className="text-xl font-headline font-bold text-black mb-5">Adresse de livraison</h2>

                                {addresses.length > 0 && (
                                    <div className="mb-4 space-y-2">
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Mes adresses</p>
                                        {addresses.map(addr => (
                                            <button key={addr.id} type="button" onClick={() => setSelectedAddressId(addr.id === selectedAddressId ? null : addr.id)}
                                                className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${selectedAddressId === addr.id ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                                                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${selectedAddressId === addr.id ? "border-black bg-black" : "border-gray-300"}`}>
                                                    {selectedAddressId === addr.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-semibold text-black">{addr.label}</p>
                                                        {addr.isPrimary && (
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>Principale</span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-0.5">{addr.address}, {addr.city} {addr.postalCode}</p>
                                                </div>
                                            </button>
                                        ))}
                                        <button type="button" onClick={() => setSelectedAddressId(null)}
                                            className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${selectedAddressId === null ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                                            <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-colors ${selectedAddressId === null ? "border-black bg-black" : "border-gray-300"}`}>
                                                {selectedAddressId === null && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                            </div>
                                            <p className="text-sm font-semibold text-black">Nouvelle adresse</p>
                                        </button>
                                    </div>
                                )}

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
                                                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${saveAddress ? "bg-black border-black" : "border-gray-300"}`}>
                                                        {saveAddress && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                                                    </div>
                                                    <span className="text-xs text-gray-600">Sauvegarder cette adresse</span>
                                                </button>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="py-6">
                                <h2 className="text-xl font-headline font-bold text-black mb-5">Méthode de paiement</h2>
                                <div className="space-y-2.5">
                                    <button type="button" onClick={() => setPaymentMethod("COD")}
                                        className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer ${paymentMethod === "COD" ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                                        <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${paymentMethod === "COD" ? "border-black bg-black" : "border-gray-300"}`}>
                                            {paymentMethod === "COD" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-bold text-black">Paiement à la livraison</p>
                                            <p className="text-xs text-gray-400 mt-0.5">Payez en espèces à la réception de votre commande</p>
                                        </div>
                                    </button>
                                    <button type="button" onClick={() => setPaymentMethod("CMI")}
                                        className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer ${paymentMethod === "CMI" ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>
                                        <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${paymentMethod === "CMI" ? "border-black bg-black" : "border-gray-300"}`}>
                                            {paymentMethod === "CMI" && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-bold text-black">Paiement par carte (CMI)</p>
                                            <p className="text-xs text-gray-400 mt-0.5">Paiement sécurisé par carte bancaire</p>
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="w-full lg:w-[28%] flex-shrink-0 lg:sticky lg:top-24 flex flex-col">

                            <div className="pb-6 border-b border-black flex items-end" style={{ height: titleDivHeight }}>
                                <h2 className="text-4xl font-headline font-bold text-black tracking-tight">Récapitulatif</h2>
                            </div>

                            <div className="pt-5 flex flex-col gap-4">
                                <div className="space-y-3">
                                    {itemsSnapshot.map(i => (
                                        <div key={i.variantId} className="flex gap-3 items-center border-b border-gray-100 pb-3">
                                            <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 relative"
                                                style={{ backgroundImage: "url('/productbg.png')", backgroundSize: "cover", backgroundPosition: "center" }}>
                                                {i.imageUrl && <img src={`${IMG_BASE}${i.imageUrl}`} alt={i.title} className="absolute inset-0 w-full h-full object-cover" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-headline font-bold text-black truncate">{i.title}</p>
                                                {i.variantLabel !== "Standard" && <p className="text-xs text-gray-400">{i.variantLabel}</p>}
                                                <p className="text-xs text-gray-400">× {i.qty}</p>
                                            </div>
                                            <div className="flex items-end gap-0.5 flex-shrink-0">
                                                <span className="text-base font-bold text-black leading-none">{Math.round(i.subtotalLine)}</span>
                                                <span className="text-xs font-light text-gray-400 mb-0.5">MAD</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-400">Sous-total HT</span>
                                    <span className="text-sm font-semibold text-gray-700">{Math.round(subtotal)} MAD</span>
                                </div>
                                {promoDiscount > 0 && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-400">Remise ({promoApplied?.code})</span>
                                        <span className="text-sm font-semibold text-emerald-600">-{Math.round(promoDiscount)} MAD</span>
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-400">TVA (20%)</span>
                                    <span className="text-sm font-semibold text-gray-700">{Math.round((subtotal - promoDiscount) * 0.2)} MAD</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-400">Livraison</span>
                                    <span className={`text-sm font-semibold ${freeShipping ? "text-emerald-600" : "text-gray-700"}`}>
                                        {freeShipping ? "Gratuite" : city ? `${shippingFee} MAD` : "—"}
                                    </span>
                                </div>
                                <div className="h-px bg-black" />
                                <div className="flex items-center justify-between">
                                    <span className="text-base font-bold text-black">Total TTC</span>
                                    <div className="flex items-end gap-1">
                                        <span className="text-2xl font-bold text-black leading-none">{Math.round(Math.max(0, subtotal - promoDiscount) * 1.2) + shippingFee}</span>
                                        <span className="text-sm font-light text-gray-400 mb-0.5">MAD</span>
                                    </div>
                                </div>

                                {promoApplied ? (
                                    <div className="flex items-center justify-between p-3 rounded-xl border border-black bg-gray-50">
                                        <div>
                                            <p className="text-sm font-bold text-black">{promoApplied.code}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">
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
                                            className={`flex-1 px-4 py-3 rounded-full border text-sm text-black placeholder:text-gray-400 focus:outline-none transition-all ${promoError ? "border-red-400 bg-red-50" : "border-gray-200 bg-[#F8F8F8] focus:border-black"}`}
                                        />
                                        <button type="button" onClick={handleApplyPromo} disabled={promoLoading || !promoInput.trim()}
                                            className="px-4 py-3 rounded-full border border-black text-black text-sm font-bold disabled:opacity-40 cursor-pointer hover:bg-gray-50 transition-colors">
                                            {promoLoading ? "..." : "Appliquer"}
                                        </button>
                                    </div>
                                )}

                                {paymentMethod === "CMI" && (
                                    <div className="flex items-start gap-2.5">
                                        <button type="button" role="checkbox" aria-checked={termsAccepted} onClick={() => setTermsAccepted(t => !t)}
                                            className={`w-4 h-4 mt-0.5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors cursor-pointer ${termsAccepted ? "bg-black border-black" : "border-gray-300"}`}>
                                            {termsAccepted && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                                        </button>
                                        <span className="text-xs text-gray-600">
                                            J&apos;ai lu et j&apos;accepte les{" "}
                                            <Link href="/legals/conditions" target="_blank" className="font-semibold text-black underline">conditions générales de vente</Link>.
                                        </span>
                                    </div>
                                )}

                                <motion.button
                                    type="submit"
                                    disabled={pending || redirecting || !city || !!btnError || (paymentMethod === "CMI" && !termsAccepted)}
                                    whileTap={!pending && !redirecting && !btnError ? { scale: 0.98 } : {}}
                                    animate={{ backgroundColor: btnError ? "#dc2626" : "#295DA9" }}
                                    transition={{ duration: 0.2 }}
                                    className="w-full py-3.5 rounded-full text-white text-sm font-bold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer overflow-hidden"
                                >
                                    <AnimatePresence mode="wait">
                                        <motion.span key={btnError ? "err" : (pending || redirecting) ? "load" : "idle"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} className="flex items-center justify-center gap-2">
                                            {btnError ? btnError : (pending || redirecting) ? (
                                                <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" className="animate-spin"><path d="M21 12a9 9 0 11-6.219-8.56" /></svg>Traitement...</>
                                            ) : (
                                                <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>{paymentMethod === "CMI" ? "Payer" : "Confirmer la commande"}</>
                                            )}
                                        </motion.span>
                                    </AnimatePresence>
                                </motion.button>

                                {paymentMethod === "CMI" && (
                                    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                                        {PAY_LOGOS.map(l => (
                                            <img key={l.alt} src={l.src} alt={l.alt} className="h-6 w-auto object-contain" />
                                        ))}
                                    </div>
                                )}

                                {!city && <p className="text-xs text-center text-gray-400">Sélectionnez une ville pour voir les frais de livraison</p>}
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}