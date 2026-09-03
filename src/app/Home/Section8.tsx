/* eslint-disable @next/next/no-img-element */
"use client"
import { useEffect, useRef } from "react"
import type { Section8Image } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

type Props = { images: Section8Image[] }

export default function Section8({ images }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (images.length === 0) return
    const speed = 0.5
    let pos = 0
    let raf: number

    const animate = () => {
      if (trackRef.current) {
        const w = trackRef.current.scrollWidth / 2
        pos -= speed
        if (Math.abs(pos) >= w) pos = 0
        trackRef.current.style.transform = `translateX(${pos}px)`
      }
      raf = requestAnimationFrame(animate)
    }
    raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [images])

  if (images.length === 0) return null

  const doubled = [...images, ...images, ...images, ...images, ...images]

  return (
    <section className="w-full py-14 lg:py-20 bg-white overflow-hidden">
      <div className="text-center mb-10">
        <p
          className="font-bold text-[#2579C8] uppercase tracking-widest mb-2"
          style={{ fontSize: "clamp(11px, 0.8vw, 16px)" }}
        >
          Ils nous font confiance
        </p>
        <h2
          className="font-black text-gray-900"
          style={{ fontFamily: "MozillaHeadline, Arial, sans-serif", fontSize: "clamp(24px, 2.5vw, 52px)" }}
        >
          Cabinets & cliniques partenaires
        </h2>
      </div>

      <div className="relative w-full overflow-hidden">
        <div ref={trackRef} className="flex gap-12 items-center" style={{ width: "max-content" }}>
          {doubled.map((img, i) => (
            <div key={`t-${i}`} className="flex-shrink-0 h-16 w-36 flex items-center justify-center">
              <img
                src={`${IMG_BASE}${img.url}`}
                alt=""
                className="max-h-full max-w-full object-contain transition-all duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}