/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import Link from "next/link"
import ProductCard from "@/components/card/ProductCard"
import { useAuth } from "@/context/AuthContext"
import type { Section6Data } from "./actions"

type Props = { data: Section6Data | null }

export default function Section6({ data }: Props) {
  const { accountType } = useAuth()

  if (!data || !data.category || data.products.length === 0) return null

  return (
    <section className="w-full py-14 lg:py-20 bg-white">
      <div className="w-[90%] mx-auto flex flex-col gap-8">
        <div className="flex flex-col gap-1">
          {/* <p className="text-xs font-bold text-[#2579C8] uppercase tracking-widest">Nos produits</p> */}
          <h2 className="text-3xl lg:text-[38px] font-black text-gray-900" style={{ fontFamily: "MozillaHeadline, Arial, sans-serif" }}>{data.category.name}</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {data.products.map(product => (
            <ProductCard key={product.id} product={product as any} accountType={accountType} />
          ))}
        </div>
        <div className="flex justify-center">
          <Link
            href={`/boutique?category=${data.category.slug}`}
            className="flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-[#2579C8] text-[#2579C8] text-sm font-bold hover:bg-[#2579C8] hover:text-white transition-all"
          >
            Voir plus
          </Link>
        </div>
      </div>
    </section>
  )
}