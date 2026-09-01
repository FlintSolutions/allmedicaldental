/* eslint-disable react-hooks/immutability */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
"use client"
import { useActionState, useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "@/context/AuthContext"
import {
    updateProfileAction, changePasswordAction,
    addDeliveryAddressAction, updateDeliveryAddressAction,
    setDefaultAddressAction, deleteDeliveryAddressAction,
    ActionResult, getCities
} from "./actions"

const ic = "w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-all"
const lc = "block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide"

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
        setOpen(o => !o)
        setSearch("")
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
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-[#F8F8F8] text-sm focus:outline-none focus:border-black transition-all" />
                    </div>
                    <div className="max-h-48 overflow-y-auto py-1">
                        {filtered.length === 0 ? <p className="px-4 py-3 text-sm text-gray-400">Aucune ville</p> : filtered.map(c => (
                            <button key={c} type="button" onClick={() => { onChange(c); setOpen(false); setSearch("") }}
                                className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left cursor-pointer ${value === c ? "text-[#295DA9] font-semibold bg-[#D3E5FE]/40" : "text-gray-700 hover:bg-gray-50"}`}>
                                {c}
                                {value === c && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#295DA9" strokeWidth="2.5" strokeLinecap="round"><path d="M20 6L9 17l-5-5" /></svg>}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="space-y-5">
            <div className="border-b border-black pb-3">
                <h2 className="text-xl font-headline font-bold text-black">{title}</h2>
            </div>
            {children}
        </div>
    )
}

export default function ProfilePage() {
    const { user, isLoading, refresh } = useAuth()
    const profile = user?.profile as any
    const isGoogleOnly = !!user && !(user as any).hasPassword

    const [profileResult, profileAction, profilePending] = useActionState<ActionResult | null, FormData>(updateProfileAction, null)
    const [passwordResult, passwordAction, passwordPending] = useActionState<ActionResult | null, FormData>(changePasswordAction, null)
    const profileResultRef = useRef(profileResult)
    const passwordResultRef = useRef(passwordResult)

    const [citiesList, setCitiesList] = useState<string[]>([])
    const [deliveryCity, setDeliveryCity] = useState("")
    const [deliveryPostalCode, setDeliveryPostalCode] = useState("")
    const [siegeCity, setSiegeCity] = useState("")
    const [siegePostalCode, setSiegePostalCode] = useState("")
    const [siegeSame, setSiegeSame] = useState(false)
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const passwordMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword

    const [extraAddresses, setExtraAddresses] = useState<any[]>([])
    const [showAddAddress, setShowAddAddress] = useState(false)
    const [newLabel, setNewLabel] = useState("")
    const [newAddress, setNewAddress] = useState("")
    const [newCity, setNewCity] = useState("")
    const [newPostalCode, setNewPostalCode] = useState("")
    const [addAddressLoading, setAddAddressLoading] = useState(false)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [editLabel, setEditLabel] = useState("")
    const [editAddress, setEditAddress] = useState("")
    const [editCity, setEditCity] = useState("")
    const [editPostalCode, setEditPostalCode] = useState("")
    const [addressLoading, setAddressLoading] = useState(false)

    useEffect(() => {
        getCities().then(setCitiesList).catch(() => { })
        loadAddresses()
    }, [])

    useEffect(() => {
        if (profile) {
            setDeliveryCity(profile.deliveryCity ?? "")
            setDeliveryPostalCode(profile.deliveryPostalCode ?? "")
            setSiegeCity(profile.siegeCity ?? "")
            setSiegePostalCode(profile.siegePostalCode ?? "")
            setSiegeSame(profile.siegeSameAsDelivery ?? false)
        }
    }, [profile])

    useEffect(() => {
        if (profileResult && profileResult.ts !== profileResultRef.current?.ts) {
            profileResultRef.current = profileResult
            if (profileResult.success) refresh()
        }
    }, [profileResult?.ts])

    useEffect(() => {
        if (passwordResult && passwordResult.ts !== passwordResultRef.current?.ts) {
            passwordResultRef.current = passwordResult
            if (passwordResult.success) { setNewPassword(""); setConfirmPassword("") }
        }
    }, [passwordResult?.ts])

    const loadAddresses = async () => {
        try {
            const res = await fetch("/api/addresses")
            if (res.ok) setExtraAddresses(await res.json())
        } catch { }
    }

    const handleAddAddress = async () => {
        if (!newLabel || !newAddress || !newCity || !newPostalCode) return
        setAddAddressLoading(true)
        const fd = new FormData()
        fd.set("label", newLabel); fd.set("address", newAddress)
        fd.set("city", newCity); fd.set("postalCode", newPostalCode)
        const result = await addDeliveryAddressAction(null, fd)
        setAddAddressLoading(false)
        if (result.success) {
            setShowAddAddress(false)
            setNewLabel(""); setNewAddress(""); setNewCity(""); setNewPostalCode("")
            await loadAddresses()
        }
    }

    const handleEditSave = async () => {
        if (!editingId) return
        setAddressLoading(true)
        const fd = new FormData()
        fd.set("id", String(editingId)); fd.set("label", editLabel)
        fd.set("address", editAddress); fd.set("city", editCity); fd.set("postalCode", editPostalCode)
        await updateDeliveryAddressAction(null, fd)
        setAddressLoading(false); setEditingId(null)
        await loadAddresses()
    }

    const handleSetDefault = async (id: number) => {
        setAddressLoading(true)
        await setDefaultAddressAction(id)
        setAddressLoading(false)
        await loadAddresses()
    }

    const handleDeleteAddress = async (id: number) => {
        setAddressLoading(true)
        await deleteDeliveryAddressAction(id)
        setAddressLoading(false)
        await loadAddresses()
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="w-full space-y-10">

            <div className="flex items-center gap-4 py-5 border-b border-gray-100">
                <div className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "#D3E5FE" }}>
                    <span className="text-xl font-bold" style={{ color: "#295DA9" }}>
                        {profile?.firstName?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? "?"}
                    </span>
                </div>
                <div>
                    <p className="text-lg font-bold text-black">
                        {profile ? `${profile.firstName} ${profile.lastName}` : user?.email}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-gray-400">{user?.email}</span>
                        {profile?.accountType && (
                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>
                                {profile.accountType === "PROFESSIONNEL" ? "Professionnel" : "Particulier"}
                            </span>
                        )}
                        {profile?.accountType === "PROFESSIONNEL" && (
                            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${profile.proValidated ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                                {profile.proValidated ? "Validé" : "En attente"}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <Section title="Informations personnelles">
                <form action={profileAction} className="space-y-5">
                    <input type="hidden" name="accountType" value={profile?.accountType ?? "PARTICULIER"} />
                    <input type="hidden" name="deliveryCity" value={deliveryCity} />
                    <input type="hidden" name="deliveryPostalCode" value={deliveryPostalCode} />
                    <input type="hidden" name="siegeSameAsDelivery" value={String(siegeSame)} />
                    <input type="hidden" name="siegeCity" value={siegeCity} />
                    <input type="hidden" name="siegePostalCode" value={siegePostalCode} />
                    <input type="hidden" name="deliveryAddress" value={profile?.deliveryAddress ?? ""} />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className={lc}>Prénom</label>
                            <input name="firstName" type="text" required defaultValue={profile?.firstName ?? ""} className={ic} placeholder="Jean" autoComplete="given-name" />
                        </div>
                        <div>
                            <label className={lc}>Nom</label>
                            <input name="lastName" type="text" required defaultValue={profile?.lastName ?? ""} className={ic} placeholder="Dupont" autoComplete="family-name" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className={lc}>Téléphone</label>
                            <input name="phone" type="tel" required defaultValue={profile?.phone ?? ""} onChange={e => { e.target.value = e.target.value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "") }} className={ic} placeholder="+212 6XX XXX XXX" autoComplete="tel" />
                        </div>
                        <div>
                            <label className={lc}>Email</label>
                            <input type="email" disabled value={user?.email ?? ""} className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50 text-sm text-gray-400 cursor-not-allowed" />
                        </div>
                    </div>

                    {profile?.accountType === "PROFESSIONNEL" && (
                        <div className="pt-4 border-t border-gray-100 space-y-3">
                            <p className={lc}>Informations entreprise</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className={lc}>Raison sociale</label>
                                    <input name="raisonSociale" type="text" defaultValue={profile?.raisonSociale ?? ""} className={ic} placeholder="SARL Exemple" />
                                </div>
                                <div>
                                    <label className={lc}>RC</label>
                                    <input name="rc" type="text" defaultValue={profile?.rc ?? ""} className={ic} placeholder="123456" />
                                </div>
                            </div>
                        </div>
                    )}

                    {profile?.accountType === "PROFESSIONNEL" && (
                        <div className="pt-4 border-t border-gray-100 space-y-3">
                            <p className={lc}>Adresse du siège social</p>
                            <button type="button" onClick={() => setSiegeSame(s => !s)} className="flex items-center gap-2 cursor-pointer">
                                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${siegeSame ? "bg-black border-black" : "border-gray-300"}`}>
                                    {siegeSame && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                                </div>
                                <span className="text-xs text-gray-600">Identique à l&apos;adresse de livraison</span>
                            </button>
                            {!siegeSame && (
                                <div className="space-y-3">
                                    <input name="siegeAddress" type="text" defaultValue={profile?.siegeAddress ?? ""} className={ic} placeholder="Adresse du siège" />
                                    <div className="grid grid-cols-2 gap-3">
                                        <CityDropdown value={siegeCity} onChange={setSiegeCity} cities={citiesList} />
                                        <input name="siegePostalCode" type="text" value={siegePostalCode} onChange={e => setSiegePostalCode(e.target.value.replace(/\D/g, ""))} className={ic} placeholder="Code postal" />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex justify-end pt-1">
                        <motion.button type="submit" disabled={profilePending}
                            animate={{ backgroundColor: profileResult?.success ? "#16a34a" : profileResult && !profileResult.success ? "#dc2626" : "#295DA9" }}
                            className="px-6 py-2.5 rounded-full text-sm font-bold text-white disabled:opacity-60 cursor-pointer overflow-hidden">
                            <AnimatePresence mode="wait">
                                <motion.span key={profileResult?.success ? "ok" : profilePending ? "load" : "idle"}
                                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="block">
                                    {profileResult?.success ? "Enregistré" : profilePending ? "Sauvegarde..." : profileResult?.error ? profileResult.error : "Enregistrer"}
                                </motion.span>
                            </AnimatePresence>
                        </motion.button>
                    </div>
                </form>
            </Section>

            <Section title="Mes adresses">
                <div className="space-y-3">
                    {extraAddresses.length === 0 && !showAddAddress && (
                        <div className="flex flex-col items-center justify-center py-10 border border-dashed border-gray-200 rounded-xl gap-2">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" />
                                <circle cx="12" cy="10" r="3" stroke="currentColor" />
                            </svg>
                            <p className="text-sm text-gray-400">Aucune adresse enregistrée</p>
                        </div>
                    )}

                    {extraAddresses.map(addr => (
                        <div key={addr.id}>
                            {editingId === addr.id ? (
                                <div className="p-4 rounded-xl border border-black space-y-3">
                                    <p className="text-xs font-bold text-black uppercase tracking-wider">Modifier l&apos;adresse</p>
                                    <input value={editLabel} onChange={e => setEditLabel(e.target.value)} className={ic} placeholder="Libellé" />
                                    <input value={editAddress} onChange={e => setEditAddress(e.target.value)} className={ic} placeholder="Adresse complète" />
                                    <div className="grid grid-cols-2 gap-2">
                                        <CityDropdown value={editCity} onChange={setEditCity} cities={citiesList} />
                                        <input value={editPostalCode} onChange={e => setEditPostalCode(e.target.value.replace(/\D/g, ""))} className={ic} placeholder="Code postal" />
                                    </div>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={handleEditSave} disabled={addressLoading}
                                            className="px-5 py-2 rounded-full text-xs font-bold text-white bg-black cursor-pointer disabled:opacity-40">
                                            {addressLoading ? "..." : "Enregistrer"}
                                        </button>
                                        <button type="button" onClick={() => setEditingId(null)}
                                            className="px-5 py-2 rounded-full text-xs font-medium text-gray-500 hover:text-black border border-gray-200 cursor-pointer">
                                            Annuler
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${addr.isDefault ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-300"}`}>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <p className="text-sm font-bold text-black">{addr.label}</p>
                                            {addr.isDefault && (
                                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: "#D3E5FE", color: "#295DA9" }}>
                                                    Principale
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600">{addr.address}</p>
                                        <p className="text-xs text-gray-400 mt-0.5">{addr.city} — {addr.postalCode}</p>
                                        <div className="flex items-center gap-3 mt-3">
                                            <button type="button"
                                                onClick={() => { setEditingId(addr.id); setEditLabel(addr.label); setEditAddress(addr.address); setEditCity(addr.city); setEditPostalCode(addr.postalCode) }}
                                                className="text-xs font-semibold text-[#295DA9] hover:text-[#1e4a8a] cursor-pointer transition-colors">
                                                Modifier
                                            </button>
                                            {!addr.isDefault && (
                                                <>
                                                    <span className="text-gray-200">·</span>
                                                    <button type="button" onClick={() => handleSetDefault(addr.id)} disabled={addressLoading}
                                                        className="text-xs text-gray-400 hover:text-black cursor-pointer disabled:opacity-40 transition-colors">
                                                        Définir par défaut
                                                    </button>
                                                    <span className="text-gray-200">·</span>
                                                    <button type="button" onClick={() => handleDeleteAddress(addr.id)} disabled={addressLoading}
                                                        className="text-xs text-red-400 hover:text-red-600 cursor-pointer disabled:opacity-40 transition-colors">
                                                        Supprimer
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    <AnimatePresence>
                        {showAddAddress && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                                style={{ overflow: showAddAddress ? "visible" : "hidden" }}>
                                <div className="p-4 rounded-xl border border-black space-y-3">
                                    <p className="text-xs font-bold text-black uppercase tracking-wider">Nouvelle adresse</p>
                                    <input type="text" value={newLabel} onChange={e => setNewLabel(e.target.value)} className={ic} placeholder="Libellé (ex: Bureau, Domicile)" />
                                    <input type="text" value={newAddress} onChange={e => setNewAddress(e.target.value)} className={ic} placeholder="Adresse complète" />
                                    <div className="grid grid-cols-2 gap-2">
                                        <CityDropdown value={newCity} onChange={setNewCity} cities={citiesList} />
                                        <input type="text" value={newPostalCode} onChange={e => setNewPostalCode(e.target.value.replace(/\D/g, ""))} className={ic} placeholder="Code postal" />
                                    </div>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={handleAddAddress}
                                            disabled={addAddressLoading || !newLabel || !newAddress || !newCity || !newPostalCode}
                                            className="px-5 py-2 rounded-full text-xs font-bold text-white bg-black cursor-pointer disabled:opacity-40">
                                            {addAddressLoading ? "..." : "Ajouter"}
                                        </button>
                                        <button type="button"
                                            onClick={() => { setShowAddAddress(false); setNewLabel(""); setNewAddress(""); setNewCity(""); setNewPostalCode("") }}
                                            className="px-5 py-2 rounded-full text-xs font-medium text-gray-500 hover:text-black border border-gray-200 cursor-pointer">
                                            Annuler
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {!showAddAddress && (
                        <button onClick={() => setShowAddAddress(true)}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-gray-200 text-sm text-gray-400 hover:border-black hover:text-black transition-all cursor-pointer">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round">
                                <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" />
                                <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" />
                            </svg>
                            Ajouter une adresse
                        </button>
                    )}
                </div>
            </Section>

            <Section title="Sécurité">
                {isGoogleOnly ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                        <p className="text-sm font-semibold text-amber-700 mb-1">Compte Google</p>
                        <p className="text-xs text-amber-600">Vous êtes connecté via Google. Vous n&apos;avez pas de mot de passe à changer.</p>
                    </div>
                ) : (
                    <form action={passwordAction} className="space-y-4">
                        <div>
                            <label className={lc}>Mot de passe actuel</label>
                            <input name="currentPassword" type="password" required className={ic} placeholder="••••••••" autoComplete="current-password" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className={lc}>Nouveau mot de passe</label>
                                <input name="newPassword" type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} className={ic} placeholder="••••••••" autoComplete="new-password" />
                                {newPassword.length > 0 && newPassword.length < 8 && (
                                    <p className="text-[11px] text-amber-500 mt-1.5">Au moins 8 caractères</p>
                                )}
                            </div>
                            <div>
                                <label className={lc}>Confirmer</label>
                                <input name="confirmPassword" type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                                    className={passwordMismatch ? "w-full px-4 py-3 rounded-xl border-2 border-red-400 bg-red-50 text-sm text-black focus:outline-none transition-all" : ic}
                                    placeholder="••••••••" autoComplete="new-password" />
                                {passwordMismatch && <p className="text-[11px] text-red-500 mt-1.5">Les mots de passe ne correspondent pas</p>}
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <motion.button type="submit" disabled={passwordPending || passwordMismatch}
                                animate={{ backgroundColor: passwordResult?.success ? "#16a34a" : passwordResult && !passwordResult.success ? "#dc2626" : "#295DA9" }}
                                className="px-6 py-2.5 rounded-full text-sm font-bold text-white disabled:opacity-60 cursor-pointer overflow-hidden">
                                <AnimatePresence mode="wait">
                                    <motion.span key={passwordResult?.success ? "ok" : passwordPending ? "load" : "idle"}
                                        initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="block">
                                        {passwordResult?.success ? "Modifié" : passwordPending ? "Modification..." : passwordResult?.error ? passwordResult.error : "Changer le mot de passe"}
                                    </motion.span>
                                </AnimatePresence>
                            </motion.button>
                        </div>
                    </form>
                )}
            </Section>

            <div className="h-6" />
        </div>
    )
}