/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useWishlist } from "@/context/WishlistContext"
import { useAuth } from "@/context/AuthContext"
import { getWishlistAction } from "./actions"
import ProductCard from "@/components/card/ProductCard"


type WishlistItem = {
    id: number
    productId: number
    product: {
        id: number
        title: string
        slug: string
        status: string
        images: { url: string; isPrimary: boolean }[]
        variants: { priceParticulier: number; discountParticulier: number | null; stock: number; isActive: boolean }[]
        reviews: { id: number; rating: number }[]
        category: { name: string }
    }
}



export default function FavorisPage() {
    const { user } = useAuth()
    const { toggle: toggleWishlist } = useWishlist()
    const [items, setItems] = useState<WishlistItem[]>([])
    const [loading, setLoading] = useState(true)

    const load = async () => {
        if (!user) { setLoading(false); return }
        const data = await getWishlistAction()
        setItems(data)
        setLoading(false)
    }

    useEffect(() => { load() }, [user])

    const handleRemove = async (productId: number) => {
        await toggleWishlist(productId)
        setItems(prev => prev.filter(i => i.productId !== productId))
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[40vh]">
                <div className="w-6 h-6 border-2 border-[#295DA9] border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="w-full  mx-auto  pb-20">
            <div className="bg-white sm:rounded-2xl  overflow-hidden">
                <div className="py-5 px-0 md:px-5 ">
                    <h2 className="text-base font-bold text-black">Mes favoris</h2>
                    <p className="text-xs text-gray-400 mt-0.5">{items.length} produit{items.length > 1 ? "s" : ""} sauvegardé{items.length > 1 ? "s" : ""}</p>
                </div>

                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-4 px-4">
                        <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-semibold text-gray-500">Aucun favori pour le moment</p>
                            <p className="text-xs text-gray-400 mt-1">Ajoutez des produits à vos favoris depuis la boutique</p>
                        </div>
                        <Link href="/boutique"
                            className="px-6 py-2.5 rounded-full text-sm font-bold text-white hover:opacity-90 transition-opacity"
                            style={{ backgroundColor: "#295DA9" }}>
                            Découvrir la boutique
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 py-5 px-0 md:px-5">
                        {items.map((item) => (
                            <ProductCard
                                key={item.id}
                                product={item.product as any}
                                accountType={null}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}