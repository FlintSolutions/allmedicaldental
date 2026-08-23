/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { registerAction, verifyOtpRegisterAction, completeProfileAction, InscriptionState, getCities } from "./actions"

const initialState: InscriptionState = { step: "email" }

const STEPS = [
    { key: "email", label: "Identifiants" },
    { key: "otp", label: "Vérification" },
    { key: "profile", label: "Informations" },
]

function SubmitButton({ label, loadLabel, pending, disabled, btnError }: {
    label: string; loadLabel: string; pending: boolean; disabled?: boolean; btnError: string | null
}) {
    return (
        <motion.button
            type="submit"
            disabled={pending || !!btnError || disabled}
            whileTap={!btnError && !pending && !disabled ? { scale: 0.98 } : {}}
            animate={{ backgroundColor: btnError ? "#dc2626" : "#295DA9" }}
            transition={{ duration: 0.2 }}
            className="w-full text-white py-3 rounded-full text-sm font-semibold disabled:opacity-50 cursor-pointer overflow-hidden"
        >
            <AnimatePresence mode="wait">
                <motion.span
                    key={btnError ? "err" : pending ? "load" : "idle"}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }} className="block truncate px-2"
                >
                    {btnError ? btnError : pending ? loadLabel : label}
                </motion.span>
            </AnimatePresence>
        </motion.button>
    )
}

function PersonIcon({ active }: { active: boolean }) {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" stroke={active ? "#295DA9" : "#9ca3af"} />
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={active ? "#295DA9" : "#9ca3af"} opacity="0.6" />
        </svg>
    )
}

function BuildingIcon({ active }: { active: boolean }) {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 20V6C15 4.89543 14.1046 4 13 4H5C3.89543 4 3 4.89543 3 6V20H15Z" stroke={active ? "#295DA9" : "#9ca3af"} />
            <path d="M11 20H21V10C21 8.89543 20.1046 8 19 8H15" stroke={active ? "#295DA9" : "#9ca3af"} opacity="0.6" />
            <path d="M7 8h.01M7 12h.01M7 16h.01M11 8h.01M11 12h.01M11 16h.01" stroke={active ? "#295DA9" : "#9ca3af"} strokeWidth="2" />
        </svg>
    )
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
            const spaceBelow = window.innerHeight - rect.bottom
            const spaceAbove = rect.top
            const dropdownHeight = 260
            setDropUp(spaceBelow < dropdownHeight && spaceAbove > spaceBelow)
        }
        setOpen(o => !o)
        setSearch("")
    }

    const filtered = cities.filter(c => c.toLowerCase().includes(search.toLowerCase()))

    return (
        <div ref={ref} className="relative w-full">
            <button
                ref={btnRef}
                type="button"
                onClick={handleOpen}
                className={`w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border text-sm text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${open ? "border-[#295DA9] bg-white ring-2 ring-[#295DA9]/30" : "border-gray-200 bg-[#F8F8F8]"} ${!value ? "text-gray-400" : "text-black"}`}
            >
                <span className="truncate">{value || "Ville"}</span>
                <motion.svg
                    animate={{ rotate: open ? 180 : 0 }}
                    transition={{ duration: 0.16 }}
                    width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                    className="text-gray-400 flex-shrink-0"
                >
                    <path d="M6 9l6 6 6-6" />
                </motion.svg>
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: dropUp ? 6 : -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: dropUp ? 6 : -6, scale: 0.98 }}
                        transition={{ duration: 0.14, ease: "easeOut" }}
                        className={`absolute left-0 right-0 z-50 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden ${dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}
                    >
                        <div className="p-2 border-b border-gray-100">
                            <input
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Rechercher..."
                                autoFocus
                                className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/30 focus:border-[#295DA9] transition-all"
                            />
                        </div>
                        <div className="max-h-48 overflow-y-auto py-1">
                            {filtered.length === 0 ? (
                                <p className="px-4 py-3 text-sm text-gray-400">Aucune ville trouvée</p>
                            ) : (
                                filtered.map(c => (
                                    <button
                                        key={c}
                                        type="button"
                                        onClick={() => { onChange(c); setOpen(false); setSearch("") }}
                                        className={`w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors cursor-pointer ${value === c ? "bg-[#295DA9]/8 text-[#295DA9] font-semibold" : "text-gray-700 hover:bg-gray-50"}`}
                                    >
                                        {c}
                                        {value === c && (
                                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-[#295DA9] flex-shrink-0">
                                                <path d="M20 6L9 17l-5-5" />
                                            </svg>
                                        )}
                                    </button>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}


export default function InscriptionPage() {
    const [state, setState] = useState<InscriptionState>(initialState)

    const [regState, regAction, regPending] = useActionState(registerAction, initialState)
    const [otpState, otpAction, otpPending] = useActionState(verifyOtpRegisterAction, { step: "otp" as const })
    const [profileState, profileAction, profilePending] = useActionState(completeProfileAction, { step: "profile" as const })

    const pending = regPending || otpPending || profilePending

    const [btnError, setBtnError] = useState<string | null>(null)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const [otp, setOtp] = useState("")
    const [accountType, setAccountType] = useState<"PARTICULIER" | "PROFESSIONNEL">("PARTICULIER")
    const [siegeSame, setSiegeSame] = useState(false)
    const [cgv, setCgv] = useState(false)

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")
    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [phone, setPhone] = useState("")
    const [deliveryAddress, setDeliveryAddress] = useState("")
    const [deliveryCity, setDeliveryCity] = useState("")
    const [deliveryPostalCode, setDeliveryPostalCode] = useState("")
    const [raisonSociale, setRaisonSociale] = useState("")
    const [rc, setRc] = useState("")
    const [siegeAddress, setSiegeAddress] = useState("")
    const [siegeCity, setSiegeCity] = useState("")
    const [siegePostalCode, setSiegePostalCode] = useState("")

    const [citiesList, setCitiesList] = useState<string[]>([])
    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const stepParam = params.get("step")
        const userIdParam = params.get("userId")
        if (stepParam === "2" && userIdParam) {
            setState({ step: "profile", userId: Number(userIdParam) })
        }
    }, [])

    useEffect(() => {
        getCities().then(setCitiesList).catch(() => { })
    }, [])

    const passwordMismatch = confirm.length > 0 && password !== confirm
    const step1Valid = email.length > 0 && password.length >= 8 && password === confirm
    const otpValid = otp.length === 6
    const step3BaseValid = !!(firstName && lastName && phone && deliveryAddress && deliveryCity && deliveryPostalCode && cgv)
    const step3ProValid = accountType === "PROFESSIONNEL"
        ? !!(raisonSociale && rc && (siegeSame || (siegeAddress && siegeCity && siegePostalCode)))
        : true
    const step3Valid = step3BaseValid && step3ProValid
    useEffect(() => {
        if (!regState.ts) return
        if (regState.redirect) { window.location.href = regState.redirect; return }
        if (regState.step === "otp") setState({ step: "otp", userId: regState.userId })
        if (regState.error) {
            setBtnError(regState.error)
            timerRef.current = setTimeout(() => setBtnError(null), 5000)
        }
    }, [regState.ts])

    useEffect(() => {
        if (!otpState.ts) return
        if (otpState.step === "profile") setState({ step: "profile", userId: otpState.userId })
        if (otpState.error) {
            setBtnError(otpState.error)
            timerRef.current = setTimeout(() => setBtnError(null), 5000)
        }
    }, [otpState.ts])

    useEffect(() => {
        if (!profileState.ts) return
        if (profileState.step === "done") {
            window.location.href = profileState.redirect ?? "/"
            return
        }
        if (profileState.error) {
            setBtnError(profileState.error)
            timerRef.current = setTimeout(() => setBtnError(null), 5000)
        }
    }, [profileState.ts])

    useEffect(() => {
        return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    }, [])

    const resetBtn = () => {
        if (btnError) {
            setBtnError(null)
            if (timerRef.current) clearTimeout(timerRef.current)
        }
    }

    const ic = "w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/30 focus:border-[#295DA9] transition-all cursor-text"
    const icErr = "w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border border-red-400 bg-red-50 text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-300 transition-all cursor-text"
    const lc = "block text-xs sm:text-sm font-medium text-black mb-1 sm:mb-1.5"

    const currentStepIndex = STEPS.findIndex((s) => s.key === state.step)

    return (
        <div className="w-full">
            <div className="mb-6 sm:mb-8">


                <AnimatePresence mode="wait">
                    {state.step === "email" && (
                        <motion.div key="t1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                            <h1 className="text-xl sm:text-2xl font-bold text-black tracking-tight mb-1">Créer un compte</h1>
                            <p className="text-xs sm:text-sm text-gray-400">Commencez avec votre adresse email</p>
                        </motion.div>
                    )}
                    {state.step === "otp" && (
                        <motion.div key="t2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                            <h1 className="text-xl sm:text-2xl font-bold text-black tracking-tight mb-1">Vérification</h1>
                            <p className="text-xs sm:text-sm text-gray-400">Entrez le code envoyé à votre email</p>
                        </motion.div>
                    )}
                    {state.step === "profile" && (
                        <motion.div key="t3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                            <h1 className="text-xl sm:text-2xl font-bold text-black tracking-tight mb-1">Votre profil</h1>
                            <p className="text-xs sm:text-sm text-gray-400">Complétez vos informations pour continuer</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="mb-6 sm:mb-8 flex gap-1.5 sm:gap-2">
                {STEPS.map((s, i) => (
                    <div key={s.key} className="flex-1 flex flex-col gap-1.5">
                        <span className={`text-[10px] sm:text-xs font-bold transition-colors duration-300 ${currentStepIndex >= i ? "text-[#295DA9]" : "text-gray-300"}`}>
                            {i + 1}. {s.label}
                        </span>
                        <motion.div
                            animate={{ backgroundColor: currentStepIndex >= i ? "#295DA9" : "#e5e7eb" }}
                            transition={{ duration: 0.4 }}
                            className="h-1 w-full rounded-full"
                        />
                    </div>
                ))}
            </div>

            <AnimatePresence mode="wait">

                {state.step === "email" && (
                    <motion.div key="email" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }}>
                        <form action={regAction} className="space-y-3 sm:space-y-4">
                            <div>
                                <label className={lc}>Email</label>
                                <input name="email" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); resetBtn() }} autoComplete="email" placeholder="vous@exemple.com" className={ic} />
                            </div>
                            <div>
                                <label className={lc}>Mot de passe</label>
                                <input name="password" type="password" required value={password} onChange={(e) => { setPassword(e.target.value); resetBtn() }} autoComplete="new-password" placeholder="••••••••" className={ic} />
                            </div>
                            <div>
                                <label className={lc}>Confirmer le mot de passe</label>
                                <input name="confirm" type="password" required value={confirm} onChange={(e) => { setConfirm(e.target.value); resetBtn() }} autoComplete="new-password" placeholder="••••••••" className={passwordMismatch ? icErr : ic} />
                                <AnimatePresence>
                                    {passwordMismatch && (
                                        <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="text-xs text-red-500 mt-1">
                                            Les mots de passe ne correspondent pas
                                        </motion.p>
                                    )}
                                </AnimatePresence>
                            </div>
                            {btnError && (btnError.includes("Connectez-vous") || btnError.includes("incomplet")) ? (
                                <div className="pt-1 space-y-3">
                                    <div className="w-full px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600 text-center">
                                        {btnError}
                                    </div>
                                    <Link
                                        href="/connexion"
                                        className="w-full flex items-center justify-center py-3 rounded-full text-sm font-semibold text-white cursor-pointer"
                                        style={{ backgroundColor: "#295DA9" }}
                                    >
                                        Se connecter
                                    </Link>
                                </div>
                            ) : (
                                <div className="pt-1">
                                    <SubmitButton label="Continuer" loadLabel="Envoi du code..." pending={pending} btnError={btnError} disabled={!step1Valid} />
                                </div>
                            )}
                        </form>

                        <div className="mt-4 flex items-center gap-3">
                            <div className="flex-1 h-px bg-gray-100" />
                            <span className="text-xs text-gray-400">ou</span>
                            <div className="flex-1 h-px bg-gray-100" />
                        </div>

                        <a href="/api/auth/google" className="mt-3 w-full flex items-center justify-center gap-3 px-4 py-2.5 sm:py-3 rounded-full border border-gray-200 bg-[#F8F8F8] text-sm font-medium text-black hover:bg-gray-100 transition-colors cursor-pointer">
                            <svg width="16" height="16" viewBox="0 0 48 48" fill="none">
                                <path d="M43.611 20.083H42V20H24v8h11.303C33.953 32.006 29.373 35 24 35c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" fill="#FFC107" />
                                <path d="M6.306 14.691l6.571 4.819C14.655 17.108 19.001 14 24 14c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" fill="#FF3D00" />
                                <path d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 35c-5.354 0-9.919-3.006-12.29-7.413l-6.522 5.025C9.505 39.556 16.227 44 24 44z" fill="#4CAF50" />
                                <path d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" fill="#1976D2" />
                            </svg>
                            Continuer avec Google
                        </a>

                        <p className="text-center text-xs sm:text-sm text-gray-400 mt-5 sm:mt-6">
                            Déjà un compte ?{" "}
                            <Link href="/connexion" className="text-[#295DA9] font-medium hover:underline cursor-pointer">Se connecter</Link>
                        </p>
                    </motion.div>
                )}

                {state.step === "otp" && (
                    <motion.div key="otp" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }}>
                        <form action={otpAction} className="space-y-5">
                            <input type="hidden" name="userId" value={state.userId} />
                            <input type="hidden" name="code" value={otp} />
                            <div>
                                <p className="text-sm font-medium text-black mb-0.5">Vérifiez votre email</p>
                                <p className="text-xs text-gray-400 mb-4">Un code à 6 chiffres a été envoyé. Il expire dans 10 minutes.</p>
                                <input
                                    type="text" inputMode="numeric" maxLength={6} value={otp}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(/\D/g, "").slice(0, 6)
                                        setOtp(val)
                                        resetBtn()
                                    }}
                                    onFocus={resetBtn} placeholder="000000"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#F8F8F8] text-2xl font-bold text-black text-center tracking-[0.5em] placeholder:tracking-normal placeholder:font-normal placeholder:text-gray-300 placeholder:text-base focus:outline-none focus:ring-2 focus:ring-[#295DA9]/30 focus:border-[#295DA9] transition-all cursor-text"
                                />
                            </div>
                            <SubmitButton label="Vérifier" loadLabel="Vérification..." pending={pending} btnError={btnError} disabled={!otpValid} />
                        </form>
                        <div className="mt-5 text-center">
                            <button onClick={() => setState(initialState)} className="text-xs sm:text-sm text-gray-400 hover:text-black transition-colors cursor-pointer">
                                Retour
                            </button>
                        </div>
                    </motion.div>
                )}

                {state.step === "profile" && (
                    <motion.div key="profile" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }}>
                        <form action={profileAction} className="space-y-4 sm:space-y-5">
                            <input type="hidden" name="userId" value={state.userId} />
                            <input type="hidden" name="accountType" value={accountType} />
                            <input type="hidden" name="siegeSameAsDelivery" value={String(siegeSame)} />
                            <input type="hidden" name="acceptedCGV" value={String(cgv)} />

                            <div>
                                <label className={lc}>Type de compte</label>
                                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                    {(["PARTICULIER", "PROFESSIONNEL"] as const).map((type) => {
                                        const active = accountType === type
                                        return (
                                            <button
                                                key={type} type="button"
                                                onClick={() => { setAccountType(type); resetBtn() }}
                                                className={`px-3 py-3 sm:px-4 sm:py-4 rounded-xl border text-sm font-medium transition-all cursor-pointer flex flex-row items-center gap-3 text-left ${active ? "border-[#295DA9] bg-[#295DA9]/5" : "border-gray-200 bg-[#F8F8F8] hover:border-gray-300"}`}
                                            >
                                                {type === "PARTICULIER" ? <PersonIcon active={active} /> : <BuildingIcon active={active} />}
                                                <span className="flex flex-col">
                                                    <span className={`font-semibold text-xs sm:text-sm ${active ? "text-[#295DA9]" : "text-gray-700"}`}>
                                                        {type === "PARTICULIER" ? "Particulier" : "Professionnel"}
                                                    </span>
                                                    <span className={`text-[10px] sm:text-xs mt-0.5 ${active ? "text-[#295DA9]/60" : "text-gray-400"}`}>
                                                        {type === "PARTICULIER" ? "Personne physique" : "Personne morale"}
                                                    </span>
                                                </span>
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {accountType === "PARTICULIER" && (
                                <motion.div key="particulier" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3 sm:space-y-4">
                                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                        <div>
                                            <label className={lc}>Prénom</label>
                                            <input name="firstName" type="text" required value={firstName} onChange={(e) => { setFirstName(e.target.value); resetBtn() }} placeholder="Jean" className={ic} />
                                        </div>
                                        <div>
                                            <label className={lc}>Nom</label>
                                            <input name="lastName" type="text" required value={lastName} onChange={(e) => { setLastName(e.target.value); resetBtn() }} placeholder="Dupont" className={ic} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className={lc}>Téléphone</label>
                                        <input name="phone" type="tel" required value={phone} onChange={(e) => { const v = e.target.value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, ""); setPhone(v); resetBtn() }} placeholder="+212 6XX XXX XXX" className={ic} />
                                    </div>
                                    <div>
                                        <label className={lc}>Adresse de livraison</label>
                                        <div className="flex flex-col gap-2">
                                            <input name="deliveryAddress" type="text" required value={deliveryAddress} onChange={(e) => { setDeliveryAddress(e.target.value); resetBtn() }} placeholder="Adresse" className={ic} />
                                            <div className="grid grid-cols-2 gap-2">
                                                <CityDropdown value={deliveryCity} onChange={(v) => { setDeliveryCity(v); resetBtn() }} cities={citiesList} />
                                                <input type="hidden" name="deliveryCity" value={deliveryCity} />
                                                <input name="deliveryPostalCode" type="text" required value={deliveryPostalCode} onChange={(e) => { setDeliveryPostalCode(e.target.value.replace(/\D/g, "")); resetBtn() }} placeholder="Code postal" className={ic} />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {accountType === "PROFESSIONNEL" && (
                                <motion.div key="professionnel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3 sm:space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                                        <div>
                                            <label className={lc}>Prénom</label>
                                            <input name="firstName" type="text" required value={firstName} onChange={(e) => { setFirstName(e.target.value); resetBtn() }} placeholder="Jean" className={ic} />
                                        </div>
                                        <div>
                                            <label className={lc}>Nom</label>
                                            <input name="lastName" type="text" required value={lastName} onChange={(e) => { setLastName(e.target.value); resetBtn() }} placeholder="Dupont" className={ic} />
                                        </div>
                                        <div>
                                            <label className={lc}>Téléphone</label>
                                            <input name="phone" type="tel" required value={phone} onChange={(e) => { const v = e.target.value.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, ""); setPhone(v); resetBtn() }} placeholder="+212 6XX XXX XXX" className={ic} />
                                        </div>
                                    </div>

                                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                                        <p className="text-[10px] sm:text-xs text-amber-700">Compte soumis à validation (24-48h). Une fois validé : tarifs dégressifs, devis PDF et facturation.</p>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                                        <div>
                                            <label className={lc}>Raison sociale</label>
                                            <input name="raisonSociale" type="text" required value={raisonSociale} onChange={(e) => { setRaisonSociale(e.target.value); resetBtn() }} placeholder="SARL Exemple" className={ic} />
                                        </div>
                                        <div>
                                            <label className={lc}>RC (registre de commerce)</label>
                                            <input name="rc" type="text" required value={rc} onChange={(e) => { setRc(e.target.value); resetBtn() }} placeholder="123456" className={ic} />
                                        </div>
                                    </div>

                                    <div>
                                        <label className={lc}>Adresse de livraison</label>
                                        <div className="flex flex-col gap-2">
                                            <input name="deliveryAddress" type="text" required value={deliveryAddress} onChange={(e) => { setDeliveryAddress(e.target.value); resetBtn() }} placeholder="Adresse" className={ic} />
                                            <div className="grid grid-cols-2 gap-2">
                                                <select name="deliveryCity" required value={deliveryCity} onChange={(e) => { setDeliveryCity(e.target.value); resetBtn() }} className={ic}>
                                                    <option value="" disabled>Ville</option>
                                                    {citiesList.map(c => (
                                                        <option key={c} value={c}>{c}</option>
                                                    ))}
                                                </select>
                                                <input name="deliveryPostalCode" type="text" required value={deliveryPostalCode} onChange={(e) => { setDeliveryPostalCode(e.target.value.replace(/\D/g, "")); resetBtn() }} placeholder="Code postal" className={ic} />
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <label className={lc}>Adresse du siège</label>
                                        <button type="button" onClick={() => setSiegeSame(!siegeSame)} className="flex items-center gap-2 mb-3 cursor-pointer">
                                            <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${siegeSame ? "bg-[#295DA9] border-[#295DA9]" : "border-gray-300"}`}>
                                                {siegeSame && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                                            </div>
                                            <span className="text-xs sm:text-sm text-gray-600">Identique à l&apos;adresse de livraison</span>
                                        </button>
                                        <AnimatePresence>
                                            {!siegeSame && (
                                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                                                    <div className="flex flex-col gap-2">
                                                        <input name="siegeAddress" type="text" value={siegeAddress} onChange={(e) => { setSiegeAddress(e.target.value); resetBtn() }} placeholder="Adresse" className={ic} />
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <CityDropdown value={siegeCity} onChange={(v) => { setSiegeCity(v); resetBtn() }} cities={citiesList} />
                                                            <input type="hidden" name="siegeCity" value={siegeCity} />
                                                            <input name="siegePostalCode" type="text" value={siegePostalCode} onChange={(e) => { setSiegePostalCode(e.target.value.replace(/\D/g, "")); resetBtn() }} placeholder="Code postal" className={ic} />
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            )}

                            <button type="button" onClick={() => { setCgv(!cgv); resetBtn() }} className="flex items-start gap-2 cursor-pointer w-full text-left">
                                <div className={`mt-0.5 w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${cgv ? "bg-[#295DA9] border-[#295DA9]" : "border-gray-300"}`}>
                                    {cgv && <svg width="10" height="8" viewBox="0 0 10 8" fill="none"><path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                                </div>
                                <span className="text-xs sm:text-sm text-gray-600">J&apos;accepte les conditions générales de vente</span>
                            </button>

                            <div className="pt-1">
                                <SubmitButton label="Créer mon compte" loadLabel="Création en cours..." pending={pending} btnError={btnError} disabled={!step3Valid} />
                            </div>
                        </form>
                    </motion.div>
                )}

            </AnimatePresence>
        </div>
    )
}