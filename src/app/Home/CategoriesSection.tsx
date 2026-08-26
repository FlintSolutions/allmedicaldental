/* eslint-disable @next/next/no-img-element */
"use client"
import { useRef, useState } from "react"
import Link from "next/link"
import type { HomeCategory } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""
const COLORS = ["#3E6678", "#1A3A5C", "#164F7F", "#347DB9"]

type Props = { categories: HomeCategory[] }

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

export default function CategoriesSection({ categories }: Props) {
    const desktopScrollRef = useRef<HTMLDivElement>(null)
    const mobileScrollRef = useRef<HTMLDivElement>(null)
    const [atStart, setAtStart] = useState(true)
    const [atEnd, setAtEnd] = useState(false)
    const [mobAtStart, setMobAtStart] = useState(true)
    const [mobAtEnd, setMobAtEnd] = useState(false)

    const scroll = (dir: "left" | "right") => {
        if (!desktopScrollRef.current) return
        const card = desktopScrollRef.current.querySelector("a")
        if (!card) return
        const cardW = card.getBoundingClientRect().width
        const gap = window.innerWidth * 0.005
        desktopScrollRef.current.scrollBy({ left: dir === "left" ? -(cardW + gap) * 2 : (cardW + gap) * 2, behavior: "smooth" })
    }

    const mobileScroll = (dir: "left" | "right") => {
        if (!mobileScrollRef.current) return
        const card = mobileScrollRef.current.querySelector("a")
        if (!card) return
        const cardW = card.getBoundingClientRect().width
        const gap = window.innerWidth * 0.03
        mobileScrollRef.current.scrollBy({ left: dir === "left" ? -(cardW + gap) : (cardW + gap), behavior: "smooth" })
    }

    const onScroll = () => {
        if (!desktopScrollRef.current) return
        const { scrollLeft, scrollWidth, clientWidth } = desktopScrollRef.current
        setAtStart(scrollLeft <= 4)
        setAtEnd(scrollLeft + clientWidth >= scrollWidth - 4)
    }

    const onMobileScroll = () => {
        if (!mobileScrollRef.current) return
        const { scrollLeft, scrollWidth, clientWidth } = mobileScrollRef.current
        setMobAtStart(scrollLeft <= 4)
        setMobAtEnd(scrollLeft + clientWidth >= scrollWidth - 4)
    }

    if (categories.length === 0) return null

    return (
        <section className="w-full py-14 lg:py-20 bg-white overflow-hidden">
            <div className="w-[90%] mx-auto mb-6 lg:mb-8">
                <p className="text-xs font-bold text-[#2579C8] uppercase tracking-widest mb-3">Nos rayons</p>
                <div className="flex items-center justify-between">
                    <h2 className="font-headline text-3xl lg:text-5xl font-black text-gray-900">Parcourir par catégorie</h2>
                    <div className="hidden lg:flex items-center gap-2">
                        <CircleArrow dir="left" disabled={atStart} onClick={() => scroll("left")} />
                        <CircleArrow dir="right" disabled={atEnd} onClick={() => scroll("right")} />
                    </div>
                </div>
            </div>

            <div
                ref={desktopScrollRef}
                onScroll={onScroll}
                className="hidden lg:flex overflow-x-auto"
                style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    WebkitOverflowScrolling: "touch" as React.CSSProperties["WebkitOverflowScrolling"],
                }}
            >
                {categories.map((cat, i) => {
                    const color = COLORS[i % COLORS.length]
                    const isFirst = i === 0
                    const isLast = i === categories.length - 1
                    return (
                        <Link
                            key={cat.id}
                            href={`/boutique?category=${cat.slug}`}
                            className="flex-shrink-0 flex flex-col rounded-2xl overflow-hidden"
                            style={{
                                width: "calc((100vw - 5vw - 0.25 * (100vw / 4.25)) / 4)",
                                aspectRatio: "1 / 1.16",
                                marginLeft: isFirst ? "5vw" : "0.5vw",
                                marginRight: isLast ? "5vw" : "0",
                                background: color,
                            }}
                        >
                            <div className="flex items-center justify-between px-5 pt-3 pb-2">
                                <span className="text-white font-bold text-3xl leading-tight">{cat.name}</span>
                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                                    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M29.1407 13.2368L17.8748 13.2368L17.8748 15.1801L27.4448 15.1801L13.0623 29.5626L14.4373 30.9376L28.8198 16.5551V26.1251L30.7632 26.1251L30.7632 14.8593C30.7603 14.4298 30.5885 14.0188 30.2848 13.7151C29.9811 13.4115 29.5701 13.2396 29.1407 13.2368Z" fill="#529BFF" />
                                    </svg>
                                </div>
                            </div>
                            <div className="flex items-center justify-center py-2">
                                <div className="rounded-xl overflow-hidden" style={{ width: "68%", aspectRatio: "1 / 1" }}>
                                    {cat.image ? (
                                        <img src={`${IMG_BASE}${cat.image}`} alt={cat.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.1)" }}>
                                            <span className="text-white/30 text-4xl font-black">{cat.name[0]}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="px-5 pb-4">
                                {cat.description ? (
                                    <p className="text-white/80 text-base leading-relaxed line-clamp-2">{cat.description}</p>
                                ) : (
                                    <p className="text-white/40 text-sm">Voir les produits</p>
                                )}
                            </div>
                        </Link>
                    )
                })}
            </div>

            <div
                ref={mobileScrollRef}
                onScroll={onMobileScroll}
                className="flex lg:hidden overflow-x-auto"
                style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    WebkitOverflowScrolling: "touch" as React.CSSProperties["WebkitOverflowScrolling"],
                }}
            >
                {categories.map((cat, i) => {
                    const color = COLORS[i % COLORS.length]
                    const isFirst = i === 0
                    const isLast = i === categories.length - 1
                    return (
                        <Link
                            key={cat.id}
                            href={`/boutique?category=${cat.slug}`}
                            className="flex-shrink-0 flex flex-col rounded-2xl overflow-hidden"
                            style={{
                                width: "calc((100vw - 5vw) / 2.25)",
                                aspectRatio: "1 / 1.4",
                                marginLeft: isFirst ? "5vw" : "3vw",
                                marginRight: isLast ? "5vw" : "0",
                                background: color,
                            }}
                        >
                            <div className="flex items-center justify-between px-4 pt-4 pb-2">
                                <span className="text-white font-bold text-sm leading-tight">{cat.name}</span>
                                <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                                    <svg width="22" height="22" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M29.1407 13.2368L17.8748 13.2368L17.8748 15.1801L27.4448 15.1801L13.0623 29.5626L14.4373 30.9376L28.8198 16.5551V26.1251L30.7632 26.1251L30.7632 14.8593C30.7603 14.4298 30.5885 14.0188 30.2848 13.7151C29.9811 13.4115 29.5701 13.2396 29.1407 13.2368Z" fill="#529BFF" />
                                    </svg>
                                </div>
                            </div>
                            <div className="flex items-center justify-center py-1">
                                <div className="rounded-xl overflow-hidden" style={{ width: "68%", aspectRatio: "1 / 1" }}>
                                    {cat.image ? (
                                        <img src={`${IMG_BASE}${cat.image}`} alt={cat.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.1)" }}>
                                            <span className="text-white/30 text-2xl font-black">{cat.name[0]}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="px-4 pb-3">
                                {cat.description ? (
                                    <p className="text-white/80 text-xs leading-relaxed overflow-hidden" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{cat.description}</p>
                                ) : (
                                    <p className="text-white/40 text-xs">Voir les produits</p>
                                )}
                            </div>
                        </Link>
                    )
                })}
            </div>

            <div className="flex lg:hidden items-center justify-center gap-3 mt-6">
                <CircleArrow dir="left" disabled={mobAtStart} onClick={() => mobileScroll("left")} />
                <CircleArrow dir="right" disabled={mobAtEnd} onClick={() => mobileScroll("right")} />
            </div>
        </section>
    )
}