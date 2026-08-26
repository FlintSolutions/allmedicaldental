/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useRef, useState, useEffect } from "react"
import ProductCard2 from "@/components/card/ProductCard2"
import { useAuth } from "@/context/AuthContext"
import type { Section4Data } from "./actions"

type Props = { data: Section4Data }

function CircleArrow({ dir, disabled, onClick }: { dir: "left" | "right"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${disabled ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-[#2579C8] text-white hover:bg-[#1a6ab8]"}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {dir === "left" ? <polyline points="15,18 9,12 15,6" /> : <polyline points="9,6 15,12 9,18" />}
      </svg>
    </button>
  )
}

export default function Section4({ data }: Props) {
  const { accountType } = useAuth()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024)
    check()
    window.addEventListener("resize", check)
    return () => window.removeEventListener("resize", check)
  }, [])

  if (!data || !data.category || data.products.length === 0) return null

  const cardWidth = isMobile
    ? `calc((100vw - 5vw) / 2.1)`
    : `calc((100vw - 5vw - 0.25 * (100vw / 4.25)) / 4)`

  const gap = isMobile ? "3vw" : "1.5vw"

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return
    const card = scrollRef.current.querySelector(".sec4-card") as HTMLElement
    if (!card) return
    const cardW = card.getBoundingClientRect().width
    const gapPx = isMobile ? window.innerWidth * 0.03 : window.innerWidth * 0.015
    scrollRef.current.scrollBy({ left: dir === "left" ? -(cardW + gapPx) * 2 : (cardW + gapPx) * 2, behavior: "smooth" })
  }

  const onScroll = () => {
    if (!scrollRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
    setAtStart(scrollLeft <= 4)
    setAtEnd(scrollLeft + clientWidth >= scrollWidth - 4)
  }

  return (
    <section className="w-full py-14 lg:py-20 overflow-hidden" style={{ backgroundColor: "#F8F8F8" }}>
      <div className="w-[90%] mx-auto mb-6 lg:mb-8">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-bold text-[#2579C8] uppercase tracking-widest">Nos produits</p>
            <h2 className="text-2xl lg:text-3xl font-black text-gray-900">{data.category.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            <CircleArrow dir="left" disabled={atStart} onClick={() => scroll("left")} />
            <CircleArrow dir="right" disabled={atEnd} onClick={() => scroll("right")} />
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex overflow-x-auto"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch" as React.CSSProperties["WebkitOverflowScrolling"],
        }}
      >
        {data.products.map((product, i) => {
          const isFirst = i === 0
          const isLast = i === data.products.length - 1
          return (
            <div
              key={product.id}
              className="sec4-card flex-shrink-0"
              style={{
                width: cardWidth,
                marginLeft: isFirst ? "5vw" : gap,
                marginRight: isLast ? "5vw" : "0",
              }}
            >
              <ProductCard2 product={product as any} accountType={accountType} />
            </div>
          )
        })}
      </div>
    </section>
  )
}