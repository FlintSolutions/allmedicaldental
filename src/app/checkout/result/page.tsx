"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { trackPixelEvent } from "@/lib/pixel"
import OrderSuccess from "../OrderSuccess"

type Info = { code: string; status: string; paymentStatus: "UNPAID" | "PAID" | "FAILED"; total: number }

const API = process.env.NEXT_PUBLIC_API_URL ?? ""

function Result() {
    const params = useSearchParams()
    const code = params.get("code") ?? ""
    const hint = params.get("status")
    const { clearCart } = useCart()
    const { user } = useAuth()
    const [info, setInfo] = useState<Info | null>(null)

    useEffect(() => {
        if (!code) return
        let stop = false
        let n = 0
        const tick = async () => {
            try {
                const res = await fetch(`${API}/api/cmi/status/${encodeURIComponent(code)}`, { cache: "no-store" })
                if (res.ok) {
                    const d: Info = await res.json()
                    if (!stop) setInfo(d)
                    if (d.paymentStatus !== "UNPAID") return
                }
            } catch { }
            n++
            if (!stop && n < 10 && hint === "success") setTimeout(tick, 2000)
        }
        tick()
        return () => { stop = true }
    }, [code, hint])

    const paid = info?.paymentStatus === "PAID"

    useEffect(() => {
        if (!paid || !info) return
        clearCart()
        trackPixelEvent("Purchase", { value: info.total, currency: "MAD", content_type: "product" }, undefined, info.code)
    }, [paid])

    const checking = !paid && info?.paymentStatus !== "FAILED" && hint === "success"

    if (paid) return <OrderSuccess orderCode={code} isLoggedIn={!!user} />

    if (checking) {
        return (
            <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4 px-4">
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <h1 className="text-2xl font-bold text-black">Vérification du paiement...</h1>
                <p className="text-sm text-gray-400">Merci de patienter quelques secondes.</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-6 px-4 py-12">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-black mb-2">Paiement échoué</h1>
                <p className="text-sm text-gray-400">Le paiement n&apos;a pas abouti. Vous n&apos;avez pas été débité. Vous pouvez réessayer.</p>
            </div>
            <div className="flex gap-3 flex-wrap justify-center">
                <Link href="/boutique" className="px-6 py-2.5 rounded-full text-sm font-bold border border-black text-black hover:bg-gray-50 transition-colors">Continuer mes achats</Link>
                <Link href="/checkout" className="px-6 py-2.5 rounded-full text-sm font-bold text-white" style={{ backgroundColor: "#295DA9" }}>Réessayer</Link>
            </div>
        </div>
    )
}

export default function CheckoutResultPage() {
    return (
        <Suspense fallback={null}>
            <Result />
        </Suspense>
    )
}