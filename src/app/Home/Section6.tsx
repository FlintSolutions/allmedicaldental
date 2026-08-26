/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import Link from "next/link"
import ProductCard from "@/components/card/ProductCard"
import { useAuth } from "@/context/AuthContext"
import type { Section3Product } from "./actions"

type Props = { products: Section3Product[] }

export default function Section6({ products }: Props) {
  const { accountType } = useAuth()

  if (!products || products.length === 0) return null

  return (
    <section className="w-full py-14 lg:py-20 bg-white">
      <div className="w-[90%] mx-auto flex flex-col gap-8">
        <h2 className="text-2xl lg:text-3xl font-black text-gray-900">Nos produits</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map(product => (
            <ProductCard key={product.id} product={product as any} accountType={accountType} />
          ))}
        </div>
        <div className="flex justify-center">
          <Link
            href="/boutique"
            className="flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-[#2579C8] text-[#2579C8] text-sm font-bold hover:bg-[#2579C8] hover:text-white transition-all"
          >
            Voir plus
          </Link>
        </div>
      </div>
    </section>
  )
}