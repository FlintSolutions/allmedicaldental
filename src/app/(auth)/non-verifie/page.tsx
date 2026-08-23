"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"

export default function NonVerifiePage() {
  const router = useRouter()
  const [countdown, setCountdown] = useState(10)

  useEffect(() => {
    if (countdown === 0) {
      router.replace("/")
      return
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown, router])

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="flex flex-col items-center gap-8 w-full max-w-sm text-center">

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <svg
            width="180"
            height="180"
            viewBox="0 0 180 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="90" cy="90" r="72" fill="#295DA9" fillOpacity="0.08" />
            <circle cx="90" cy="90" r="52" fill="#295DA9" fillOpacity="0.12" />

            <rect x="58" y="76" width="64" height="48" rx="6" fill="#295DA9" />
            <path
              d="M68 76V66C68 57.163 75.163 50 84 50H96C104.837 50 112 57.163 112 66V76"
              stroke="#295DA9"
              strokeWidth="6"
              strokeLinecap="round"
            />

            <circle cx="90" cy="100" r="8" fill="white" />
            <rect x="87" y="104" width="6" height="10" rx="3" fill="white" />

            <circle cx="138" cy="52" r="14" fill="#295DA9" />
            <path
              d="M133 52L137 56L143 48"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.15 }}
          className="flex flex-col gap-3"
        >
          <h1 className="text-2xl font-bold text-black tracking-tight">
            Compte en cours de validation
          </h1>
          <p className="text-sm text-gray-400 leading-relaxed">
            Votre compte professionnel est en attente de validation par notre équipe.
            Vous recevrez un email dès que votre compte sera activé (sous 24 à 48h).
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.28 }}
          className="w-full flex flex-col items-center gap-3"
        >
          <motion.button
            onClick={() => router.replace("/")}
            whileTap={{ scale: 0.98 }}
            style={{ backgroundColor: "#295DA9" }}
            className="w-full text-white py-3 rounded-full text-sm font-semibold cursor-pointer"
          >
            Retour à l&apos;accueil
          </motion.button>

          <motion.p
            key={countdown}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="text-xs text-gray-400"
          >
            Redirection automatique dans{" "}
            <span className="font-semibold text-[#295DA9]">{countdown}s</span>
          </motion.p>
        </motion.div>

      </div>
    </div>
  )
}