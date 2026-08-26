/* eslint-disable @next/next/no-location-assign-relative-destination */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useActionState, useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
// import { useRouter } from "next/navigation"
import { loginAction, verifyOtpLoginAction, ConnexionState } from "./actions"

const initialState: ConnexionState = { step: "credentials" }

export default function ConnexionPage() {
  const [loginState, loginAction_, loginPending] = useActionState(loginAction, initialState)
  const [otpState, otpAction_, otpPending] = useActionState(verifyOtpLoginAction, loginState)

  const isOtp = loginState.step === "otp"
  const pending = isOtp ? otpPending : loginPending

  const [btnError, setBtnError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])
  const [googleError, setGoogleError] = useState<string | null>(null)

  // const router = useRouter()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const error = params.get("error")
    if (error === "compte_desactive") {
      setGoogleError("Votre compte a été désactivé")
    } else if (error === "google_no_email") {
      setGoogleError("Aucun email associé à ce compte Google")
    } else if (error === "google_failed") {
      setGoogleError("Échec de la connexion avec Google")
    }
  }, [])

  useEffect(() => {
    if (!loginState.ts) return
    if (loginState.redirect) { window.location.replace(loginState.redirect); return }
    if (loginState.error) {
      setBtnError(loginState.error)
      timerRef.current = setTimeout(() => setBtnError(null), 5000)
    }
  }, [loginState.ts])

  useEffect(() => {
    if (!otpState.ts) return
    if (otpState.redirect) { window.location.replace(otpState.redirect); return }
    if (otpState.error) {
      setBtnError(otpState.error)
      timerRef.current = setTimeout(() => setBtnError(null), 5000)
    }
  }, [otpState.ts])

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [])

  const resetBtn = () => {
    if (btnError) {
      setBtnError(null)
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }

  const handleOtpChange = (index: number, value: string) => {
    resetBtn()
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    if (value && index < 5) inputsRef.current[index + 1]?.focus()
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) inputsRef.current[index - 1]?.focus()
  }

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    const newOtp = [...otp]
    text.split("").forEach((char, i) => { newOtp[i] = char })
    setOtp(newOtp)
    const nextEmpty = newOtp.findIndex((v) => !v)
    inputsRef.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus()
  }

  return (
    <div className="w-full ">
      <div className="mb-8">


        <AnimatePresence mode="wait">
          {!isOtp ? (
            <motion.div key="title-creds" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <h1 className="text-2xl font-bold text-black tracking-tight mb-1">Connexion</h1>
              <p className="text-sm text-gray-400">Entrez vos identifiants pour continuer</p>
            </motion.div>
          ) : (
            <motion.div key="title-otp" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <h1 className="text-2xl font-bold text-black tracking-tight mb-1">Verification</h1>
              <p className="text-sm text-gray-400">Un code a 6 chiffres a ete envoye a votre email</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        {!isOtp ? (
          <motion.div key="credentials" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }}>
            <form action={loginAction_} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-black">Email</label>
                <input
                  name="email" type="email" required onFocus={resetBtn} autoComplete="email"
                  placeholder="vous@exemple.com"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/30 focus:border-[#295DA9] transition-all cursor-text"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-black">Mot de passe</label>
                <input
                  name="password" type="password" required onFocus={resetBtn} autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/30 focus:border-[#295DA9] transition-all cursor-text"
                />
              </div>
              <div className="pt-1">
                <motion.button
                  type="submit" disabled={pending || !!btnError}
                  whileTap={!btnError && !pending ? { scale: 0.98 } : {}}
                  animate={{ backgroundColor: btnError ? "#dc2626" : "#295DA9" }}
                  transition={{ duration: 0.2 }}
                  className="w-full text-white py-3 rounded-full text-sm font-semibold disabled:opacity-80 cursor-pointer overflow-hidden"
                >
                  <AnimatePresence mode="wait">
                    <motion.span key={btnError ? "err" : pending ? "load" : "idle"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} className="block truncate px-2">
                      {btnError ? btnError : pending ? "Connexion..." : "Se connecter"}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </div>
            </form>

            <div className="mt-4 flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-100" />
              <span className="text-xs text-gray-400">ou</span>
              <div className="flex-1 h-px bg-gray-100" />
            </div>

            <a
              href={googleError ? "#" : "/api/auth/google"}
              onClick={googleError ? (e) => { e.preventDefault(); setGoogleError(null); window.location.href = "/api/auth/google" } : undefined}
              className={`mt-4 w-full flex items-center justify-center gap-3 px-4 py-3 rounded-full border text-sm font-medium transition-colors cursor-pointer ${googleError
                  ? "border-red-200 bg-red-50/50 text-red-500"
                  : "border-gray-200 bg-[#F8F8F8] text-black hover:bg-gray-100"
                }`}
            >
              <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M43.611 20.083H42V20H24v8h11.303C33.953 32.006 29.373 35 24 35c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" fill={googleError ? "#fca5a5" : "#FFC107"} />
                <path d="M6.306 14.691l6.571 4.819C14.655 17.108 19.001 14 24 14c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" fill={googleError ? "#fca5a5" : "#FF3D00"} />
                <path d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 35c-5.354 0-9.919-3.006-12.29-7.413l-6.522 5.025C9.505 39.556 16.227 44 24 44z" fill={googleError ? "#fca5a5" : "#4CAF50"} />
                <path d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" fill={googleError ? "#fca5a5" : "#1976D2"} />
              </svg>
              {googleError ? googleError : "Continuer avec Google"}
            </a>

            <p className="text-center text-sm text-gray-400 mt-6">
              Pas encore de compte ?{" "}
              <Link href="/inscription" className="text-[#295DA9] font-medium hover:underline cursor-pointer">
                S&apos;inscrire
              </Link>
            </p>
          </motion.div>
        ) : (
          <motion.div key="otp" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.22 }}>
            <form action={otpAction_} className="space-y-6">
              <input type="hidden" name="userId" value={loginState.userId} />
              <input type="hidden" name="code" value={otp.join("")} />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-black">Code de verification</label>
                <div className="flex gap-2 justify-between">
                  {otp.map((digit, index) => (
                    <motion.input
                      key={index}
                      ref={(el) => { inputsRef.current[index] = el }}
                      type="text" inputMode="numeric" maxLength={1} value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={handleOtpPaste} onFocus={resetBtn}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05, duration: 0.2 }}
                      className="w-12 h-12 text-center text-lg font-bold text-black bg-[#F8F8F8] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#295DA9]/30 focus:border-[#295DA9] transition-all cursor-text"
                    />
                  ))}
                </div>
              </div>
              <motion.button
                type="submit" disabled={pending || !!btnError || otp.join("").length < 6}
                whileTap={!btnError && !pending ? { scale: 0.98 } : {}}
                animate={{ backgroundColor: btnError ? "#dc2626" : "#295DA9" }}
                transition={{ duration: 0.2 }}
                className="w-full text-white py-3 rounded-full text-sm font-semibold disabled:opacity-80 cursor-pointer overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  <motion.span key={btnError ? "err" : pending ? "load" : "idle"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} className="block truncate px-2">
                    {btnError ? btnError : pending ? "Verification..." : "Verifier le code"}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </form>
            <div className="mt-5 text-center">
              <button onClick={() => window.location.reload()} className="text-sm text-gray-400 hover:text-black transition-colors cursor-pointer">
                Retour a la connexion
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}