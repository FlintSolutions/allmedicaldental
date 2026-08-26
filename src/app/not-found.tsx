"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { motion } from "framer-motion"

export default function NotFound() {
    const router = useRouter()
    const [count, setCount] = useState(5)

    useEffect(() => {
        const interval = setInterval(() => {
            setCount(c => {
                if (c <= 1) {
                    clearInterval(interval)
                    return 0
                }
                return c - 1
            })
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (count === 0) {
            router.push("/")
        }
    }, [count, router])

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="max-w-md w-full"
            >
                <p className="text-[80px] font-black text-[#2579C8] leading-none mb-2">404</p>
                <h1 className="text-xl font-bold text-gray-900 mb-2">Page introuvable</h1>
                <p className="text-sm text-gray-400 mb-8">
                    La page que vous cherchez n&apos;existe pas ou a été déplacée.
                </p>



                <div className="flex flex-col items-center gap-4">
                    <div className="relative w-12 h-12">
                        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                            <circle cx="24" cy="24" r="20" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                            <motion.circle
                                cx="24" cy="24" r="20"
                                fill="none" stroke="#2579C8" strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 20}`}
                                initial={{ strokeDashoffset: 0 }}
                                animate={{ strokeDashoffset: 2 * Math.PI * 20 }}
                                transition={{ duration: 5, ease: "linear" }}
                            />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[#2579C8]">
                            {count}
                        </span>
                    </div>
                    <p className="text-xs text-gray-400">Redirection dans {count} seconde{count > 1 ? "s" : ""}...</p>
                </div>

                <div className="mt-8 flex items-center justify-center gap-4">
                    <Link href="/"
                        className="px-6 py-2.5 rounded-full bg-[#2579C8] text-white text-sm font-bold hover:bg-[#1d6ab5] transition-colors">
                        Retour à l&apos;accueil
                    </Link>
                    <Link href="/boutique"
                        className="px-6 py-2.5 rounded-full border border-gray-200 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-colors">
                        Voir la boutique
                    </Link>
                </div>
            </motion.div>
        </div>
    )
}