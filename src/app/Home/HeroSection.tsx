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
        <>
            <style>{`
                .hero-svg-el {
                    display: none !important;
                }
                .hero-grid-wrapper {
                    display: none !important;
                }
                .herosec{
                    height: calc(100dvh - 56px);
                }
                .textsec{

                }
                @media screen and (min-width: 768px) {
                    .herosec{
                    height: calc(100dvh - 56px);
                    }
                    .hero-grid-wrapper {
                        display: flex !important;
                        align-items: center;
                        flex-shrink: 0;
                        z-index: 2;
                    }
                    .hero-grid-el {
                        display: grid !important;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 7px;
                        height: 58vh;
                    }
                    .hero-grid-cell {
                        border-radius: 8px !important;
                    }
                }   
                @media screen and (min-width: 1440px) {
                    .herosec{
                    height: 100dvh;
                    }
                    .hero-svg-el {
                        display: block !important;
                    }
                    .hero-grid-el {
                        gap: 12px;
                        height: 72vh;
                    }
                    .hero-grid-cell {
                        border-radius: 12px !important;
                    }
                }
                .hero-grid-cell {
                    overflow: hidden;
                    background: #fff;
                    border: 1px solid rgba(255,255,255,0.2);
                    display: block;
                    transition: transform 0.3s, opacity 0.3s;
                    width: 100%;
                    aspect-ratio: 1 / 1;
                }
                .hero-grid-cell-empty {
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    flex-shrink: 0;
                }
            `}</style>

            <section
                className="herosec"
                style={{
                    position: "relative",
                    width: "100%",
                    overflow: "hidden",
                    background: "#2579C8",
                }}
            >
                <AnimatePresence mode="sync">
                    <motion.div
                        key={slide.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5, ease: "easeInOut" }}
                        style={{ position: "absolute", inset: 0, zIndex: 0 }}
                    >
                        <picture>
                            {slide.mobileImage && (
                                <source media="(max-width: 767px)" srcSet={`${IMG_BASE}${slide.mobileImage}`} />
                            )}
                            <img
                                src={`${IMG_BASE}${slide.image}`}
                                alt=""
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                        </picture>
                    </motion.div>
                </AnimatePresence>

                <AnimatePresence mode="wait">
                    <motion.svg
                        key={`svg-${slide.id}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className="hero-svg-el"
                        viewBox="0 0 447 353"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        style={{
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            height: "50vh",
                            width: "auto",
                            zIndex: 1,
                        }}
                    >
                        <path d="M0 97H180C193.255 97 204 107.745 204 121V327C204 340.255 214.745 351 228 351H443" stroke="white" strokeOpacity="0.46" />
                        <path d="M0 91H180.397C193.651 91 204.396 80.2548 204.396 67V26C204.396 12.7452 215.142 2 228.396 2L447 2" stroke="white" strokeOpacity="0.46" />
                        <path d="M204 151V155C204 168.255 214.745 179 228 179H446" stroke="white" strokeOpacity="0.46" />
                        <circle cx="263" cy="2" r="2" fill="white" />
                        <circle cx="115" cy="91" r="2" fill="white" />
                        <circle cx="204" cy="151" r="2" fill="white" />
                        <circle cx="371" cy="351" r="2" fill="white" />
                    </motion.svg>
                </AnimatePresence>

                <div
                    style={{
                        position: "relative",
                        zIndex: 2,
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    <div
                        style={{
                            width: "90%",
                            marginLeft: "auto",
                            marginRight: "auto",
                            height: "100%",
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            paddingTop: "96px",
                            paddingBottom: "96px",
                            position: "relative",
                        }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                className="lg:max-w-[36%] max-w-[70%]"
                                key={`content-${slide.id}`}
                                initial={{ opacity: 0, x: -28 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -28 }}
                                transition={{ duration: 0.45, ease: "easeOut" }}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "24px",
                                    alignItems: "flex-start",
                                    wordBreak: "break-word",
                                    minWidth: 0,
                                    flexShrink: 0,
                                    zIndex: 2,
                                    marginTop: "-32px",
                                }}
                            >
                                {slide.header && (
                                    <div
                                        style={{
                                            fontFamily: "MozillaHeadline, Arial, sans-serif",
                                            fontSize: "clamp(32px, 3.5vw, 80px)",
                                            fontWeight: 900,
                                            lineHeight: 1.1,
                                            color: "#fff",
                                            maxWidth: "80%",
                                            marginBottom: "8px",
                                        }}
                                        dangerouslySetInnerHTML={{ __html: slide.header }}
                                    />
                                )}
                                {slide.description && (
                                    <div
                                        className="lg:max-w-[100%] max-w-[90%]"
                                        style={{
                                            fontSize: "clamp(13px, 1.2vw, 22px)",
                                            lineHeight: 1.9,
                                            opacity: 0.9,
                                            color: "#fff",
                                            marginBottom: "8px",
                                        }}
                                    >
                                        {slide.description
                                            .replace(/<[^>]*>/g, "")
                                            .replace(/&nbsp;/g, " ")
                                            .split(/(?<=\.)/)
                                            .map((s) => s.trim())
                                            .filter(Boolean)
                                            .map((sentence, i) => (
                                                <span key={i} style={{ display: "block" }}>
                                                    {sentence}
                                                </span>
                                            ))}
                                    </div>
                                )}
                                {slide.buttonLabel && (
                                    slide.buttonHref ? (
                                        <Link
                                            href={slide.buttonHref}
                                            style={{
                                                alignSelf: "flex-start",
                                                padding: "16px 32px",
                                                borderRadius: "8px",
                                                fontWeight: 700,
                                                fontSize: "clamp(12px, 0.9vw, 18px)",
                                                background: slide.buttonColor ?? "#ffffff",
                                                color: slide.buttonLabelColor ?? "#000000",
                                                textDecoration: "none",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {slide.buttonLabel}
                                        </Link>
                                    ) : (
                                        <span
                                            style={{
                                                alignSelf: "flex-start",
                                                padding: "16px 32px",
                                                borderRadius: "8px",
                                                fontWeight: 700,
                                                fontSize: "clamp(12px, 0.9vw, 18px)",
                                                background: slide.buttonColor ?? "#ffffff",
                                                color: slide.buttonLabelColor ?? "#000000",
                                                whiteSpace: "nowrap",
                                            }}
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
                                    className="hero-grid-wrapper"
                                >
                                    <div
                                        className="hero-grid-el"
                                        onMouseEnter={() => setPaused(true)}
                                        onMouseLeave={() => { setGroupHovered(false); setPaused(false) }}
                                        style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)" }}
                                    >
                                        {slide.products.slice(0, 9).map((sp) => {
                                            const img = sp.product.images.find(x => x.isPrimary) ?? sp.product.images[0]
                                            return (
                                                <Link
                                                    key={sp.id}
                                                    href={`/boutique/${sp.product.slug}`}
                                                    className="hero-grid-cell"
                                                    style={{
                                                        transform: groupHovered === sp.id ? "scale(1.05)" : "scale(1)",
                                                        opacity: groupHovered && groupHovered !== sp.id ? 0.65 : 1,
                                                        width: undefined,
                                                        height: undefined,
                                                    }}
                                                    onMouseEnter={() => setGroupHovered(sp.id)}
                                                    onMouseLeave={() => setGroupHovered(false)}
                                                >
                                                    {img ? (
                                                        <img
                                                            src={`${IMG_BASE}${img.url}`}
                                                            alt={sp.product.title}
                                                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                                        />
                                                    ) : (
                                                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "18px", fontWeight: 900 }}>{sp.product.title[0]}</span>
                                                        </div>
                                                    )}
                                                </Link>
                                            )
                                        })}
                                        {Array.from({ length: Math.max(0, 9 - slide.products.length) }).map((_, i) => (
                                            <div
                                                key={`empty-${i}`}
                                                className="hero-grid-cell hero-grid-cell-empty"
                                                style={{ width: undefined, height: undefined }}
                                            />
                                        ))}
                                    </div>
                                </motion.div>
                            </AnimatePresence>
                        )}
                    </div>
                </div>

                {slides.length > 1 && (
                    <div style={{ position: "absolute", bottom: "32px", left: "50%", transform: "translateX(-50%)", zIndex: 20, width: "90%" }}>
                        <div style={{ display: "flex", gap: "12px" }}>
                            {slides.map((s, i) => (
                                <button
                                    key={s.id}
                                    onClick={() => goTo(i)}
                                    style={{ flex: 1, height: "4px", position: "relative", cursor: "pointer", background: "none", border: "none", padding: 0 }}
                                >
                                    <div style={{ position: "absolute", inset: 0, borderRadius: "9999px", background: "rgba(255,255,255,0.3)" }} />
                                    {i === current && (
                                        <motion.div
                                            style={{ position: "absolute", top: 0, bottom: 0, left: 0, borderRadius: "9999px", background: "#fff", width: `${progress}%` }}
                                        />
                                    )}
                                    {i < current && (
                                        <div style={{ position: "absolute", inset: 0, borderRadius: "9999px", background: "#fff" }} />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </section>
        </>
    )
}