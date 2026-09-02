/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/exhaustive-deps */
"use client"
import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import type { HeroSlide } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""
const SLIDE_DURATION = 8000

type Props = { slides: HeroSlide[] }

export default function HeroSection({ slides }: Props) {
    const [current, setCurrent] = useState(0)
    const [paused, setPaused] = useState(false)
    const [progress, setProgress] = useState(0)
    const [groupHovered, setGroupHovered] = useState<number | false>(false)
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)
    const pausedAtRef = useRef<number>(0)

    const goTo = useCallback((idx: number) => {
        setCurrent(idx)
        setProgress(0)
        pausedAtRef.current = 0
    }, [])

    const next = useCallback(() => {
        setCurrent(c => (c + 1) % slides.length)
        setProgress(0)
        pausedAtRef.current = 0
    }, [slides.length])

    useEffect(() => {
        if (slides.length <= 1) return
        if (paused) {
            if (intervalRef.current) clearInterval(intervalRef.current)
            if (progressRef.current) clearInterval(progressRef.current)
            pausedAtRef.current = progress
            return
        }
        const elapsed = pausedAtRef.current
        const remaining = SLIDE_DURATION - (elapsed / 100) * SLIDE_DURATION
        const timeout = setTimeout(() => {
            next()
            intervalRef.current = setInterval(next, SLIDE_DURATION)
        }, remaining)
        progressRef.current = setInterval(() => {
            setProgress(p => {
                const newP = p + (100 / (SLIDE_DURATION / 50))
                return newP >= 100 ? 100 : newP
            })
        }, 50)
        return () => {
            clearTimeout(timeout)
            if (intervalRef.current) clearInterval(intervalRef.current)
            if (progressRef.current) clearInterval(progressRef.current)
        }
    }, [paused, current, next, slides.length])

    useEffect(() => {
        if (!paused) setProgress(0)
    }, [current])

    if (slides.length === 0) return null
    const slide = slides[current]

    return (
        <section
            className="relative w-full overflow-hidden bg-[#2579C8] lg:!h-screen"
            style={{ height: "calc(100dvh - 56px)" }}
        >
            <AnimatePresence mode="sync">
                <motion.div
                    key={slide.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                    className="absolute inset-0"
                >
                    <picture>
                        {slide.mobileImage && (
                            <source media="(max-width: 1023px)" srcSet={`${IMG_BASE}${slide.mobileImage}`} />
                        )}
                        <img
                            src={`${IMG_BASE}${slide.image}`}
                            alt=""
                            className="w-full h-full object-cover"
                        />
                    </picture>
                    {/* <div className="absolute inset-0 bg-black/35" /> */}
                </motion.div>
            </AnimatePresence>

            <div className="relative z-10 h-full flex items-center">
                <div className="w-[90%] mx-auto flex flex-col lg:flex-row items-center justify-between gap-10 h-full pt-32 pb-24 lg:pt-24 lg:pb-24">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`content-${slide.id}`}
                            initial={{ opacity: 0, x: -28 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -28 }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                            className="flex flex-col gap-6 w-full lg:w-[33%] -mt-8 items-start break-words min-w-0 [word-break:break-word]"
                        >
                            {slide.header && (
                                <div
                                    className="text-[52px] lg:mb-3 mb-0 font-black leading-tight text-white"
                                    style={{ fontFamily: "MozillaHeadline, Arial, sans-serif" }}
                                    dangerouslySetInnerHTML={{ __html: slide.header }}
                                />
                            )}
                            {slide.description && (
                                <div
                                    className="text-[18px] mb-0 lg:mb-6 opacity-90 leading-relaxed text-white lg:max-w-none max-w-[60%]"
                                    dangerouslySetInnerHTML={{ __html: slide.description }}
                                />
                            )}
                            {slide.buttonLabel && (
                                slide.buttonHref ? (
                                    <Link
                                        href={slide.buttonHref}
                                        className="self-start px-8 py-4 rounded-lg text-[14px] font-bold"
                                        style={{ background: slide.buttonColor ?? "#ffffff", color: slide.buttonLabelColor ?? "#000000" }}
                                    >
                                        {slide.buttonLabel}
                                    </Link>
                                ) : (
                                    <span
                                        className="self-start px-8 py-4 rounded-lg text-[14px] font-bold"
                                        style={{ background: slide.buttonColor ?? "#ffffff", color: slide.buttonLabelColor ?? "#000000" }}
                                    >
                                        {slide.buttonLabel}
                                    </span>
                                )
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {slide.products.length > 0 && (
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={`products-${slide.id}`}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.45, ease: "easeOut", delay: 0.1 }}
                                className="hidden lg:flex items-center gap-6 flex-shrink-0"
                            >
                                <motion.svg
                                    key={`svg-${slide.id}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.45, ease: "easeOut" }}
                                    style={{ height: "50vh", width: "auto", flexShrink: 0 }}
                                    viewBox="0 0 447 353"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path d="M0 97H180C193.255 97 204 107.745 204 121V327C204 340.255 214.745 351 228 351H443" stroke="white" strokeOpacity="0.46" />
                                    <path d="M0 91H180.397C193.651 91 204.396 80.2548 204.396 67V26C204.396 12.7452 215.142 2 228.396 2L447 2" stroke="white" strokeOpacity="0.46" />
                                    <path d="M204 151V155C204 168.255 214.745 179 228 179H446" stroke="white" strokeOpacity="0.46" />
                                    <circle cx="263" cy="2" r="2" fill="white" />
                                    <circle cx="115" cy="91" r="2" fill="white" />
                                    <circle cx="204" cy="151" r="2" fill="white" />
                                    <circle cx="371" cy="351" r="2" fill="white" />
                                </motion.svg>

                                <div
                                    className="grid grid-cols-3 gap-3 flex-shrink-0"
                                    style={{ height: "72vh" }}
                                    onMouseEnter={() => setPaused(true)}
                                    onMouseLeave={() => { setGroupHovered(false); setPaused(false) }}
                                >
                                    {slide.products.slice(0, 9).map((sp) => {
                                        const img = sp.product.images.find(x => x.isPrimary) ?? sp.product.images[0]
                                        const cellSize = "calc((72vh - 24px) / 3)"
                                        return (
                                            <Link
                                                key={sp.id}
                                                href={`/boutique/${sp.product.slug}`}
                                                className="rounded-xl overflow-hidden bg-white border border-white/20 transition-all duration-300 flex-shrink-0"
                                                style={{
                                                    width: cellSize,
                                                    height: cellSize,
                                                    transform: groupHovered === sp.id ? "scale(1.12)" : "scale(1)",
                                                    opacity: groupHovered && groupHovered !== sp.id ? 0.6 : 1,
                                                }}
                                                onMouseEnter={() => setGroupHovered(sp.id)}
                                                onMouseLeave={() => setGroupHovered(false)}
                                            >
                                                {img ? (
                                                    <img src={`${IMG_BASE}${img.url}`} alt={sp.product.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <span className="text-white/40 text-lg font-black">{sp.product.title[0]}</span>
                                                    </div>
                                                )}
                                            </Link>
                                        )
                                    })}
                                    {Array.from({ length: Math.max(0, 9 - slide.products.length) }).map((_, i) => {
                                        const cellSize = "calc((72vh - 24px) / 3)"
                                        return (
                                            <div
                                                key={`empty-${i}`}
                                                className="rounded-xl bg-white/5 border border-white/10 flex-shrink-0"
                                                style={{ width: cellSize, height: cellSize }}
                                            />
                                        )
                                    })}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    )}
                </div>
            </div>

            {slides.length > 1 && (
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 w-[90%]">
                    <div className="flex gap-3">
                        {slides.map((s, i) => (
                            <button
                                key={s.id}
                                onClick={() => goTo(i)}
                                className="flex-1 h-1 relative cursor-pointer"
                            >
                                <div className="absolute inset-0 rounded-full bg-white/30" />
                                {i === current && (
                                    <motion.div
                                        className="absolute inset-y-0 left-0 rounded-full bg-white"
                                        style={{ width: `${progress}%` }}
                                    />
                                )}
                                {i < current && (
                                    <div className="absolute inset-0 rounded-full bg-white" />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </section>
    )
}